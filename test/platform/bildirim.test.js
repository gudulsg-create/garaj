import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

for (const [type,room,metin,hash] of [
  ['test','','Oyun davetleri','#bildirim'],
  ['cuma','','hayırlı cumalar',''],
  ['antrenman','','Bir saat içinde','#lig'],
  ['davet','','çağırıyor','#bildirim'],
  ['sohbet','salon','Salon sohbetinde','#sohbet'],
  ['sohbet','masa1','Masa sohbetinde','#oyunlar'],
]) test('Bildirim ve hedef: '+type+' '+room,async()=>{
  const handlers={};
  let notification, url, pending;
  const self={
    addEventListener(k,f){handlers[k]=f;},
    registration:{scope:'https://example.org/garaj/',showNotification(title,options){notification=options;}},
  };
  vm.runInNewContext(readFileSync(new URL('../../sw.js',import.meta.url),'utf8'),{
    self, URL, clients:{openWindow(u){url=u;}},
  });
  const waitUntil=p=>{pending=p;};
  handlers.push({data:{json:()=>({type,room,m:'gizli mesaj'})},waitUntil});
  await pending;
  assert.ok(notification.body.includes(metin));
  assert.ok(!JSON.stringify(notification).includes('gizli mesaj'));
  handlers.notificationclick({notification:{...notification,close(){}},waitUntil});
  await pending;
  assert.equal(url,'https://example.org/garaj/'+hash);
});
