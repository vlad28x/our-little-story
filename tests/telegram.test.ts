import { CONTENT_VERSION } from '../src/content/version';
import { createHash } from 'node:crypto';
import { describe,expect,it,vi } from 'vitest';
import { preserveLocalPrivateData } from '../src/persistence/notes';
import { validateSave as parseSave } from '../src/persistence/validateSave';
import { initialState } from '../src/state/initialState';
import { reduceSave } from '../src/state/reducer';
import type { CloudAPI } from '../src/telegram/bridge';
import { CloudConflict,cloudErrorText,cloudRaw,CloudSession,splitCloudText,TelegramCloud } from '../src/telegram/cloud';
import { defaultFourth,finishFour } from './chapter4Helpers';
import { finishFive } from './chapter5Helpers';
import { finishArc } from './finalArcHelpers';
import { runTo } from './helpers';
import {legacyCloudData} from './legacySave';
import type {SaveV1} from '../src/state/types';
class FakeCloud implements CloudAPI {
  data=new Map<string,string>();failKey='';failReads=false;setCalls:string[]=[];
  getItem(key:string,done:(error:string|null,value:string)=>void){done(this.failReads?'offline':null,this.data.get(key)??'');}
  getItems(keys:string[],done:(error:string|null,values:Record<string,string>)=>void){expect(Buffer.byteLength(JSON.stringify({keys}),'utf8')).toBeLessThanOrEqual(4096);done(this.failReads?'offline':null,Object.fromEntries(keys.map(k=>[k,this.data.get(k)??''])));}
  setItem(key:string,value:string,done:(error:string|null,stored:boolean)=>void){this.setCalls.push(key);if(key===this.failKey){done('offline',false);return;}expect(key).toMatch(/^[A-Za-z0-9_-]{1,128}$/);if(Buffer.byteLength(JSON.stringify({key,value}),'utf8')>4096){done('DATA_TOO_LONG',false);return;}this.data.set(key,value);done(null,true);}
}
const HEAD='five_meetings_v1_head';
describe('Telegram cloud snapshots',()=>{
  it('migrates a finished content27 story in Telegram without changing its progress',async()=>{
    const save=finishArc(10);
    save.unlocked=[1,2,3,4,5,6,7,8,9,10];
    save.continuation='walk';save.continuation10='movie';
    const api=new FakeCloud();
    const raw=JSON.stringify({...save,contentVersion:27});
    const chunks=splitCloudText(raw);
    chunks.forEach((value,i)=>api.data.set(`five_meetings_v1_a_${i}`,value));
    api.data.set(HEAD,JSON.stringify({version:1,current:{slot:'a',count:chunks.length,length:raw.length,hash:createHash('sha256').update(raw).digest('hex')},previous:null}));
    const cloud=new TelegramCloud(api);
    const snapshot=await cloud.read();
    expect(snapshot.save).toEqual(save);
    expect(snapshot.needsRewrite).toBe(true);
    await cloud.write(snapshot.save!,snapshot.head);
    expect(await cloud.read()).toMatchObject({save,needsRewrite:false});
  });
  it('resets old cloud progress once while preserving settings and code rights',async()=>{
    const old=finishArc(10);old.settings.sound=true;old.unlocked=[1,2,3,4,5,6,7,8,9,10];
    const api=new FakeCloud();for(const [key,value]of Object.entries(legacyCloudData({...old,contentVersion:23} as unknown as SaveV1)))api.data.set(key,value);
    const cloud=new TelegramCloud(api),snapshot=await cloud.read(),save=snapshot.save!;
    expect(save.contentVersion).toBe(CONTENT_VERSION);expect(save.campaign.completed).toEqual([]);expect(save.campaign.active).toBeNull();expect(save.settings).toEqual(old.settings);expect(save.unlocked).toEqual(old.unlocked);expect(snapshot.needsRewrite).toBe(true);
    await cloud.write(save,snapshot.head);const next=await new TelegramCloud(api).read();expect(next.save).toEqual(save);expect(next.needsRewrite).toBe(false);
    const started=reduceSave(save,{type:'start'});await cloud.write(started,next.head);expect((await new TelegramCloud(api).read()).save).toEqual(started);expect(started.campaign.active?.nodeId).toBe('c1.prologue');
  });
  it.each(['accept','her','none'] as const)('preserves goodbye4=%s in JSON and a fresh Telegram client',async goodbye=>{
    const save=finishFive(finishFour(undefined,{...defaultFourth,goodbye}));
    const imported=parseSave(JSON.stringify(save));expect(imported).toEqual(save);
    expect(imported.campaign.records[4]!.story.c4Goodbye).toBe(goodbye);expect(imported.campaign.records[5]!.story.c4Goodbye).toBe(goodbye);
    const api=new FakeCloud();await new TelegramCloud(api).write(imported,'');
    const loaded=(await new TelegramCloud(api).read()).save;expect(loaded).toEqual(imported);
    expect(loaded?.campaign.startStates[5]?.c4Goodbye).toBe(goodbye);
  });


  it('preserves matching device answers when explicitly selecting an old text-free cloud copy',()=>{
    const local=finishArc(10),legacy=parseSave(JSON.stringify({...local,privateNotes:{},privateWords:{},localNoteRevision:0}));
    const recovered=preserveLocalPrivateData(legacy,local);
    expect(parseSave(JSON.stringify(recovered))).toEqual(recovered);expect(recovered.privateNotes).toEqual(local.privateNotes);expect(recovered.privateWords).toEqual(local.privateWords);
    expect(recovered.campaign).toEqual(legacy.campaign);expect(recovered.revision).toBe(legacy.revision);
    expect(parseSave(cloudRaw(recovered)).privateNotes).toEqual(local.privateNotes);
  });

  it('does not split an emoji into invalid Unicode at a native storage boundary',()=>{
    const text='я'.repeat(3499)+'💗'+'a'.repeat(3498)+'🙂'+'\\"\n\u0000\ud800'.repeat(400);const chunks=splitCloudText(text);
    expect(chunks.join('')).toBe(text);for(const chunk of chunks){expect(Buffer.byteLength(JSON.stringify(chunk),'utf8')).toBeLessThanOrEqual(3000);expect(chunk.endsWith('\ud83d')).toBe(false);}
  });
  it('bounds Cyrillic storage requests and saves canonical snapshots with byte-sized chunks',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api),base=reduceSave(initialState(),{type:'start'}),save={...base,campaign:{...base.campaign,active:runTo('c1.plan')}};
    const raw='я'.repeat(3500);
    await new Promise<void>(resolve=>api.setItem('old_chunk',raw.slice(0,3500),error=>{expect(error).toBe('DATA_TOO_LONG');resolve();}));
    await cloud.write(save,'');expect((await cloud.read()).save).toEqual(save);expect(cloudRaw(save)).not.toContain('journal');
  });
  it('round trips the entire five-chapter story and real-life preference in legal chunks',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api),save=reduceSave(finishFive(),{type:'continuation',value:'game'});
    expect((await cloud.read()).save).toBeNull();const head=await cloud.write(save,'');const loaded=await cloud.read();
    expect(head).toBe(api.data.get(HEAD));expect(loaded.save).toEqual(save);expect(loaded.damaged).toBe(false);expect(api.data.size).toBeGreaterThan(2);expect(api.setCalls.at(-1)).toBe(HEAD);
  });
  it.each([null,'game','movie','cafe','walk','decline','public','chat','later'] as const)('preserves meeting choice %s on a fresh cloud client',async value=>{
    const save=reduceSave(finishFive(),{type:'continuation',value}),api=new FakeCloud();
    await new TelegramCloud(api).write(save,'');
    expect((await new TelegramCloud(api).read()).save).toEqual(save);
    expect(save.continuation).toBe(value);
  });
  it('syncs a choice from an old null cloud copy, changed choice, and reset after rewriting chapter five',async()=>{
    const main=finishFive(),api=new FakeCloud(),cloud=new TelegramCloud(api);
    const head=await cloud.write(main,'');
    const session=new CloudSession(cloud,head,cloudRaw(main));
    const cafe=reduceSave(main,{type:'continuation',value:'cafe'});await session.push(cafe);
    expect((await new TelegramCloud(api).read()).save?.continuation).toBe('cafe');
    const decline=reduceSave(cafe,{type:'continuation',value:'decline'});await session.push(decline);
    expect((await cloud.read()).save?.continuation).toBe('decline');
    const rewritten=reduceSave(decline,{type:'rewrite',chapter:5});await session.push(rewritten);
    expect((await cloud.read()).save).toEqual(rewritten);expect(rewritten.continuation).toBeNull();
  });
  it('keeps the committed story after a partial write and recovers its previous bank after corruption',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api),a=initialState(),b=reduceSave(a,{type:'start'});
    const first=await cloud.write(a,'');api.failKey='five_meetings_v1_b_0';await expect(cloud.write(b,first)).rejects.toThrow();expect((await cloud.read()).save).toEqual(a);
    api.failKey='';await cloud.write(b,first);api.data.set('five_meetings_v1_b_0','broken');const loaded=await cloud.read();expect(loaded.save).toBeNull();expect(loaded.backup).toEqual(a);expect(loaded.damaged).toBe(true);
    // Interrupted recovery must preserve the good previous bank as well.
    api.failKey=HEAD;await expect(cloud.write(a,loaded.head)).rejects.toThrow();expect((await cloud.read()).backup).toEqual(a);
    api.failKey='';await cloud.write(a,loaded.head);expect((await cloud.read()).save).toEqual(a);
  });
  it('does not treat offline reads or unknown metadata as an empty cloud',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api);api.failReads=true;await expect(cloud.read()).rejects.toThrow();api.failReads=false;
    api.data.set(HEAD,'{broken');expect(await cloud.read()).toMatchObject({damaged:true,save:null});expect(api.setCalls).toEqual([]);
    api.data.set(HEAD,JSON.stringify({version:99}));expect((await cloud.read()).damaged).toBe(true);
  });
  it('refuses stale-device writes before changing any chunk',async()=>{
    const api=new FakeCloud(),one=new TelegramCloud(api),two=new TelegramCloud(api),a=initialState();const head=await one.write(a,'');
    await one.write(reduceSave(a,{type:'start'}),head);const count=api.setCalls.length;await expect(two.write(a,head)).rejects.toBeInstanceOf(CloudConflict);expect(api.setCalls).toHaveLength(count);
  });
  it('serializes rapid actions and detects later remote changes even if revision numbers match',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api),a=initialState(),session=new CloudSession(cloud,'',null);
    const b=reduceSave(a,{type:'start'});await Promise.all([session.push(a),session.push(b)]);expect((await cloud.read()).save).toEqual(b);
    const count=api.setCalls.length;await session.push(b);expect(api.setCalls).toHaveLength(count);
    const other={...b,settings:{...b.settings,sound:true}};await cloud.write(other,session.head);await expect(session.check()).rejects.toBeInstanceOf(CloudConflict);await expect(session.push(a)).rejects.toThrow();
  });
  it('times out an unresponsive client rather than hanging on startup',async()=>{
    vi.useFakeTimers();try{
      const api=new FakeCloud();api.getItem=()=>{};const read=new TelegramCloud(api).read();const rejected=expect(read).rejects.toThrow('вовремя');await vi.advanceTimersByTimeAsync(20001);await rejected;
    }finally{vi.useRealTimers();}
  });
  it('accepts a native response slower than eight seconds without retrying or clearing the cloud',async()=>{
    vi.useFakeTimers();try{
      const api=new FakeCloud();let calls=0;api.getItem=(_key,done)=>{calls++;setTimeout(()=>done(null,''),12000);};
      const read=new TelegramCloud(api).read();await vi.advanceTimersByTimeAsync(12001);expect(await read).toMatchObject({head:'',damaged:false});expect(calls).toBe(1);expect(api.setCalls).toEqual([]);
    }finally{vi.useRealTimers();}
  });
  it('reports the failed write phase and safe native code, never arbitrary error payloads',async()=>{
    const api=new FakeCloud();api.setItem=(_key,_value,done)=>done('STORAGE_VALUE_TOO_LONG',false);
    const error=await new TelegramCloud(api).write(initialState(),'').catch(e=>e);expect(cloudErrorText(error)).toContain('Запись части сохранения');expect(cloudErrorText(error)).toContain('STORAGE_VALUE_TOO_LONG');expect(api.data.has(HEAD)).toBe(false);
    api.setItem=(_key,_value,done)=>done('private user=42 initData=secret',false);
    const privateError=await new TelegramCloud(api).write(initialState(),'').catch(e=>e);expect(cloudErrorText(privateError)).toContain('API_ERROR');expect(cloudErrorText(privateError)).not.toMatch(/private|42|secret|initData/);
    expect(cloudErrorText(new Error('private token'))).toContain('CHECK_FAILED');expect(cloudErrorText(new Error('private token'))).not.toContain('private');
  });
  it('does not label a committed snapshot as damaged when the WebView cannot hash it',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api);await cloud.write(initialState(),'');const data=new Map(api.data),calls=api.setCalls.length;
    vi.stubGlobal('crypto',{subtle:undefined});try{
      const error=await cloud.read().catch(e=>e);expect(cloudErrorText(error)).toContain('HASH_UNAVAILABLE');expect(api.data).toEqual(data);expect(api.setCalls).toHaveLength(calls);
    }finally{vi.unstubAllGlobals();}
  });
  it('validates imports before sending bytes and bounds the cloud key count over repeated saves',async()=>{
    const api=new FakeCloud(),cloud=new TelegramCloud(api),save=finishFive();let head='';
    for(let i=0;i<8;i++)head=await cloud.write({...save,revision:save.revision+i},head);
    expect(api.data.size).toBeLessThan(155);expect(JSON.parse(cloudRaw(save)).continuation).toBeNull();
    await expect(cloud.write({...save,contentVersion:99} as unknown as typeof save,head)).rejects.toThrow();
  });
});
