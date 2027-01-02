import { DurableObject } from 'cloudflare:workers';
import { buildPushPayload } from '@block65/webcrypto-web-push';
export { Ses } from './ses.mjs';
const origin = 'https://gudulsg-create.github.io';
const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type, authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Cache-Control':'no-store'};
const answer = (data,status=200)=>Response.json(data,{headers,status});
const valid = s=>typeof s==='string' && /^[a-zA-Z0-9_-]{1,100}$/.test(s);
export default {
  async fetch(req,env){
    if(req.method==='OPTIONS') return new Response(null,{headers});
    if(req.headers.get('Origin')!==origin) return answer(false,403);
    if(new URL(req.url).pathname==='/ses'){ // spikerin insan sesi
      const r=await env.SES.getByName('ses').fetch(req);
      return new Response(r.body,{status:r.status,headers:{...headers,'Content-Type':r.headers.get('Content-Type')}});
    }
    return env.PUSH.getByName('garaj').fetch(req);
  },
  // Cuma 11.00 ve 17.00, antrenman her gün 08.00–18.00 saat başı (Türkiye); saatler wrangler.toml'da
  async scheduled(event,env){ const g=env.PUSH.getByName('garaj'); await (event.cron.endsWith('FRI')?g.cuma(event.scheduledTime):g.antrenman(event.scheduledTime)); }
};
export class Garaj extends DurableObject {
  constructor(ctx,env){
    super(ctx,env);
    this.db=ctx.storage;
    ctx.blockConcurrencyWhile(async()=>{
      this.keys=await this.db.get('keys');
      if(!this.keys){
        const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
        const {d}=await crypto.subtle.exportKey('jwk',pair.privateKey);
        const raw=await crypto.subtle.exportKey('raw',pair.publicKey);
        const publicKey=btoa(String.fromCharCode(...new Uint8Array(raw))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
        this.keys={subject:origin+'/garaj/',privateKey:d,publicKey};
        await this.db.put('keys',this.keys);
      }
    });
  }
  async send(sub,data){
    const payload=await buildPushPayload({data:JSON.stringify(data),options:{ttl:data.type==='davet'?90:data.type==='cuma'?10800:data.type==='antrenman'?3000:300}},sub,this.keys);
    return fetch(sub.endpoint,{...payload,redirect:'manual'});
  }
  async sendAll(targets,data){
    await Promise.allSettled(targets.map(async ([key,{sub}])=>{
      const res=await this.send(sub,data);
      if([404,410].includes(res.status))await this.db.transaction(async tx=>{
        if((await tx.get(key))?.sub.endpoint===sub.endpoint)await tx.delete(key);
      });
    }));
  }
  /** Hedefleri 35'erli gönderir; fazlası sıraya girer (bir çalışmada 50 istek sınırı var). */
  async dagit(targets,data,now){
    await this.db.transaction(async tx=>{
      for(let i=35;i<targets.length;i+=35){
        const batch=targets.slice(i,i+35).map(([key,v])=>[key,v.user]);
        await tx.put('job:'+now+':'+crypto.randomUUID(),{batch,data,now});
      }
      if(targets.length>35 && !(await tx.getAlarm()))await tx.setAlarm(Date.now()+1000);
    });
    return this.sendAll(targets.slice(0,35),data);
  }
  /** Hayırlı cumalar: bildirimi açık herkese. Aynı saat için ikinci kez tetiklenirse göndermez. */
  async cuma(saat){
    const yeni=await this.db.transaction(async tx=>{ if((await tx.get('cuma'))>=saat)return false; await tx.put('cuma',saat); return true; });
    if(yeni) await this.dagit([...await this.db.list({prefix:'sub:'})],{type:'cuma',room:''},Date.now());
  }
  /** Garaj Ligi: bu saatte antrenmanı olan cihazlara. Plandaki son geçerli gün sayılır; sezon bitince susar. */
  async antrenman(z){
    const yeni=await this.db.transaction(async tx=>{ if((await tx.get('antrenman'))>=z)return false; await tx.put('antrenman',z); return true; });
    const saat=new Date(z+10800000).getUTCHours();
    const targets=!yeni?[]:[...await this.db.list({prefix:'sub:'})].filter(([,{ant}])=>ant&&z<ant.son&&ant.plan.findLast(x=>x.z<=z)?.h.includes(saat));
    if(targets.length) await this.dagit(targets,{type:'antrenman',room:''},Date.now());
  }
  async alarm(){
    const jobs=await this.db.list({prefix:'job:',limit:2});
    if(!jobs.size)return;
    const [key,{batch,data,now}]=jobs.entries().next().value;
    if(Date.now()-now<90000){
      const users=new Map(batch);
      const rows=await this.db.get([...users.keys()]);
      await this.sendAll([...rows].filter(([k,v])=>users.get(k)===v.user),data);
    }
    await this.db.delete(key);
    if(jobs.size>1)await this.db.setAlarm(Date.now()+1000);
  }
  async fetch(req){
    let stage='request';
    try{
      if(req.method==='GET') return answer(this.keys.publicKey);
      if(req.method!=='POST'||Number(req.headers.get('Content-Length'))>4096) return answer(false,400);
      const {uid,sub,type,room,id,plan,son}=await req.json();
      const token=req.headers.get('Authorization')?.split(' ')[1];
      if(!valid(uid)||!token) return answer(false,401);
      const read=async path=>{
        const res=await fetch('https://garaj-oyun-default-rtdb.europe-west1.firebasedatabase.app/'+path+'.json?auth='+encodeURIComponent(token),{redirect:'manual'});
        if(!res.ok){ stage='firebase-'+res.status; throw Error(); }
        return res.json();
      };
      stage='firebase';
      const user=await read('uidler/'+uid);
      if(!valid(user)) return answer({error:'member'},403);
      if(type==='subscribe'){
        stage='subscription';
        const url=new URL(sub.endpoint);
        for(const name of ['auth','p256dh']){
          sub.keys[name]=sub.keys[name].replace(/=+$/,'').replaceAll('+','-').replaceAll('/','_');
        }
        if(url.protocol!=='https:'||url.port||url.username||url.password||!(/^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)$/.test(url.hostname))||!valid(sub.keys.auth)||!valid(sub.keys.p256dh)) return answer({error:'subscription'},400);
        const previous=await this.db.get('sub:'+uid);
        if(previous?.sub.endpoint!==sub.endpoint){
          stage='encryption';
          const check=await this.send(sub,{type:'test',room:''});
          if(!check.ok)return answer({error:'push-'+check.status},502);
        }
        stage='storage';
        await this.db.put('sub:'+uid,{user,sub,...(previous?.user===user&&previous.ant?{ant:previous.ant}:{})});
        return answer(true);
      }
      if(type==='antrenman'){ // cihazın lig antrenman saatleri
        if(!Number.isFinite(son)||!Array.isArray(plan)||!plan.length||plan.length>4||!plan.every(x=>Number.isFinite(x?.z)&&Array.isArray(x.h)&&x.h.length===3&&x.h.every(h=>Number.isInteger(h)&&h>=8&&h<=18)))return answer(false,400);
        const tamam=await this.db.transaction(async tx=>{ const v=await tx.get('sub:'+uid); if(v?.user!==user)return false; await tx.put('sub:'+uid,{...v,ant:{son,plan:plan.map(({z,h})=>({z,h})).sort((a,b)=>a.z-b.z)}}); return true; });
        return answer(tamam,tamam?200:404);
      }
      if(type==='off'){await this.db.delete('sub:'+uid);return answer(true);}
      if(!valid(room)||!valid(id)||!['davet','sohbet'].includes(type))return answer(false,400);
      const path=type+'/'+room+'/'+id;
      const event=await read(path);
      const invite=type==='davet';
      if(!event||(invite?event.k:event.u)!==user||!Number.isFinite(event.z)||Math.abs(Date.now()-event.z)>90000)return answer(false,403);
      let recipients=null;
      if(invite) recipients=[room];
      else if(room!=='salon'){
        const m=await read('masalar/'+room) || await read('kmasa/'+room);
        recipients=[m.kurucu,m.katilim?.uye,...Object.values(m.oyuncu||{}).map(p=>p.u)];
        if(!recipients.includes(user))return answer(false,403);
      }
      const now=Date.now();
      const accepted=await this.db.transaction(async tx=>{
        const recent=(await tx.get('recent')||[]).filter(e=>now-e.time<100000);
        if(recent.some(e=>e.key===path+':'+event.z)||recent.filter(e=>e.user===user).length>=20)return false;
        recent.push({time:now,key:path+':'+event.z,user});
        await tx.put('recent',recent);return true;
      });
      if(!accepted)return answer(false,429);
      const targets=[...await this.db.list({prefix:'sub:'})].filter(([,v])=>v.user!==user&&(!recipients||recipients.includes(v.user)));
      const data={type,room:invite?'':room};
      this.ctx.waitUntil(this.dagit(targets,data,now));
      return answer(true);
    }catch{return answer({error:stage},400);}
  }
}
