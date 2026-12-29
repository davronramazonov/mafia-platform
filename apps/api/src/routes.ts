import type { FastifyInstance } from 'fastify';
import { buildExpertRoleAllocation, getDefaultMafiaCount, resolveExpertVote, spendSheriffBullet } from './expert-mode.js';
import { audit, features, hasPro, rooms, users, games, friendships, reports, wallets, giftCatalog, transactions } from './store.js';

const isAdmin=(request:any)=>{const token=process.env.MAFIA_ADMIN_TOKEN;return !!token&&request.headers.authorization===`Bearer ${token}`;};
const currentUser=(id?:string)=>users.find(u=>u.id===(id??'u_demo'))??users[0];
function allowed(userId:string,key:string){const f=features.find(x=>x.featureKey===key);const u=currentUser(userId);if(!f||f.mode==='DISABLED')return false;if(f.mode==='FREE')return true;if(f.mode==='TEMPORARILY_FREE')return (!!f.freeUntil&&new Date(f.freeUntil).getTime()>Date.now())||hasPro(u);return hasPro(u);}
function safeRoom(room:any){const {password,players,...rest}=room;return {...rest,players:players.map((id:string)=>({id,name:currentUser(id).displayName??id}))};}
function roleSet(n:number,expert?:any){const roles:string[]=[];if(expert?.enabled){const counts=buildExpertRoleAllocation({playerCount:n,mafiaCount:expert.mafiaCount,sheriffBullets:expert.sheriffBullets,bullyVoteImmunity:expert.bullyVoteImmunity,sheriffSeesDetectiveTarget:expert.sheriffSeesDetectiveTarget});for(const [role,count] of Object.entries(counts))for(let i=0;i<count;i++)roles.push(role);}else{const mafia=Math.max(1,Math.floor(n/4));roles.push(...Array(mafia).fill('MAFIA'),'DOCTOR','DETECTIVE',...Array(n-mafia-2).fill('CITIZEN'));}for(let i=roles.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[roles[i],roles[j]]=[roles[j],roles[i]];}return roles;}
function winCheck(game:any){const alive=game.players.filter((p:any)=>p.alive);const mafia=alive.filter((p:any)=>p.role==='MAFIA'||p.role==='DON').length;if(!mafia)game.winner='CITIZENS';else if(mafia>=alive.length-mafia)game.winner='MAFIA';if(game.winner)game.phase='FINISHED';}
export async function registerRoutes(app:FastifyInstance){
 app.get('/api/v1/demo',async()=>({demo:true,user:users[0],features,rooms:rooms.map(safeRoom),rules:{minPlayers:6,maxPlayers:20,phases:['LOBBY','NIGHT','DAY','VOTING','FINISHED']}}));
 app.get('/api/v1/profile/:userId',async(req:any)=>{const u=currentUser(req.params.userId);return {...u,wallet:wallets[u.id]??0,stats:{gamesPlayed:0,wins:0,winRate:0},friends:friendships.filter(x=>(x.from===u.id||x.to===u.id)&&x.status==='ACCEPTED').length};});
 app.get('/api/v1/leaderboard',async()=>users.map(u=>({id:u.id,name:u.displayName,pro:hasPro(u),wins:0,games:0})).sort((a,b)=>b.wins-a.wins));
 app.get('/api/v1/rooms',async()=>rooms.map(safeRoom));
 app.get<{Querystring:{playerCount?:string;mafiaCount?:string}}>('/api/v1/expert/preview',async(req,reply)=>{try{const playerCount=Number(req.query.playerCount??12);const mafiaCount=req.query.mafiaCount?Number(req.query.mafiaCount):undefined;const allocation=buildExpertRoleAllocation({playerCount,mafiaCount,sheriffBullets:3,bullyVoteImmunity:true,sheriffSeesDetectiveTarget:true});return {playerCount,mafiaCount:mafiaCount??getDefaultMafiaCount(playerCount),allocation};}catch(error){return reply.code(400).send({error:'INVALID_EXPERT_SETTINGS',message:error instanceof Error?error.message:'Sozlamalar xato'});}});
 app.post<{Body:{title?:string;visibility?:'PUBLIC'|'PRIVATE'|'PASSWORD';password?:string;maxPlayers?:number;userId?:string;expertMode?:boolean;mafiaCount?:number}}>('/api/v1/rooms',async(req,reply)=>{const b=req.body??{};const uid=b.userId??'u_demo';if(!allowed(uid,'create_room'))return reply.code(403).send({error:'FEATURE_LOCKED'});const visibility=b.visibility??'PUBLIC';const max=Number(b.maxPlayers??10);if(max<6||max>20)return reply.code(400).send({error:'INVALID_PLAYER_COUNT'});if(visibility==='PASSWORD'&&!b.password)return reply.code(400).send({error:'PASSWORD_REQUIRED'});if(visibility!=='PUBLIC'&&!allowed(uid,'private_rooms'))return reply.code(403).send({error:'PRO_REQUIRED',message:'Yopiq xona PRO tarifida'});if(b.expertMode&&!allowed(uid,'custom_roles'))return reply.code(403).send({error:'PRO_REQUIRED',message:'Ekspert rejimi PRO tarifida'});const expertSettings={enabled:!!b.expertMode,sheriffBullets:3,bullyVoteImmunity:true,sheriffSeesDetectiveTarget:true,...(b.mafiaCount!==undefined?{mafiaCount:b.mafiaCount}:{})};if(expertSettings.enabled){try{buildExpertRoleAllocation({playerCount:max,mafiaCount:expertSettings.mafiaCount,sheriffBullets:3,bullyVoteImmunity:true,sheriffSeesDetectiveTarget:true});}catch(error){return reply.code(400).send({error:'INVALID_EXPERT_SETTINGS',message:error instanceof Error?error.message:'Ekspert sozlamalari xato'});}}const room={id:'room_'+Date.now(),title:(b.title??'Mafia xonasi').slice(0,40),visibility,status:'WAITING' as const,playerCount:1,maxPlayers:max,hostId:uid,players:[uid],expertSettings,...(visibility==='PASSWORD'?{password:b.password}:{})};rooms.unshift(room);return reply.code(201).send(safeRoom(room));});
 app.post<{Params:{roomId:string};Body:{userId?:string;password?:string}}>('/api/v1/rooms/:roomId/join',async(req,reply)=>{const r=rooms.find(x=>x.id===req.params.roomId);if(!r)return reply.code(404).send({error:'ROOM_NOT_FOUND'});const uid=req.body?.userId??'u_demo';if(r.status!=='WAITING'||r.players.length>=r.maxPlayers)return reply.code(409).send({error:'ROOM_FULL'});if(r.visibility==='PASSWORD'&&r.password!==req.body?.password)return reply.code(403).send({error:'INVALID_PASSWORD'});if(!r.players.includes(uid))r.players.push(uid);r.playerCount=r.players.length;return {ok:true,room:safeRoom(r)};});
 app.post<{Params:{roomId:string};Body:{userId?:string;count?:number}}>('/api/v1/rooms/:roomId/demo-fill',async(req,reply)=>{
  const room=rooms.find(x=>x.id===req.params.roomId);if(!room)return reply.code(404).send({error:'ROOM_NOT_FOUND'});
  if(room.hostId!==(req.body?.userId??'u_demo'))return reply.code(403).send({error:'HOST_ONLY'});
  if(room.status!=='WAITING')return reply.code(409).send({error:'ROOM_ALREADY_STARTED'});
  const wanted=Math.min(room.maxPlayers,Math.max(6,Number(req.body?.count??6)));
  while(room.players.length<wanted){const id='bot_'+room.id+'_'+(room.players.length+1);room.players.push(id);}
  room.playerCount=room.players.length;return {ok:true,room:safeRoom(room),demoBots:room.players.filter(id=>id.startsWith('bot_')).length};
 });
 app.post<{Params:{roomId:string};Body:{userId?:string}}>('/api/v1/rooms/:roomId/start',async(req,reply)=>{const r=rooms.find(x=>x.id===req.params.roomId);if(!r)return reply.code(404).send({error:'ROOM_NOT_FOUND'});if(r.hostId!==(req.body?.userId??'u_demo'))return reply.code(403).send({error:'HOST_ONLY'});if(r.players.length<6)return reply.code(400).send({error:'NEED_SIX_PLAYERS',message:'Boshlash uchun kamida 6 o‘yinchi kerak'});if(games.some(g=>g.roomId===r.id&&g.phase!=='FINISHED'))return reply.code(409).send({error:'GAME_EXISTS'});const activeExpertSettings=r.expertSettings?.enabled?{...r.expertSettings,...(r.players.length!==r.maxPlayers?{mafiaCount:undefined}:{})}:r.expertSettings;const roles=roleSet(r.players.length,activeExpertSettings);const game:any={id:'game_'+Date.now(),roomId:r.id,phase:'NIGHT' as const,day:1,players:r.players.map((userId,i)=>({userId,role:roles[i],alive:true,...(r.expertSettings.enabled&&roles[i]==='SHERIFF'?{sheriffBullets:r.expertSettings.sheriffBullets}:{}),...(r.expertSettings.enabled&&roles[i]==='BULLY'?{bullyImmunityAvailable:r.expertSettings.bullyVoteImmunity}:{})})),votes:{},winner:null,log:['O‘yin boshlandi. Rollar maxfiy tarqatildi.'],nightActions:{} as Record<string,{action:string;targetId:string}>,expertSettings:activeExpertSettings,sheriffIntel:null};for(const bot of game.players.filter((p:any)=>p.userId.startsWith('bot_')&&['MAFIA','DON','DOCTOR','DETECTIVE','SHERIFF'].includes(p.role))){const options=game.players.filter((p:any)=>p.alive&&p.userId!==bot.userId);if(options.length){const pick=options[Math.floor(Math.random()*options.length)];game.nightActions[bot.userId]={action:bot.role==='MAFIA'||bot.role==='DON'?'KILL':bot.role==='DOCTOR'?'HEAL':'CHECK',targetId:pick.userId};if(bot.role==='DETECTIVE'&&game.expertSettings?.sheriffSeesDetectiveTarget)game.sheriffIntel={checkedPlayerId:pick.userId,day:game.day};}}games.unshift(game);r.status='IN_PROGRESS';const specials=game.players.filter((p:any)=>p.alive&&['MAFIA','DON','DOCTOR','DETECTIVE','SHERIFF'].includes(p.role));if(specials.every((p:any)=>game.nightActions[p.userId])){const kill=Object.values(game.nightActions as Record<string,{action:string;targetId:string}>).find((a)=>a.action==='KILL'),heal=Object.values(game.nightActions as Record<string,{action:string;targetId:string}>).find((a)=>a.action==='HEAL');if(kill&&kill.targetId!==heal?.targetId){const victim=game.players.find((p:any)=>p.userId===kill.targetId);if(victim)victim.alive=false;}winCheck(game);if(!game.winner)game.phase='DAY';}return {id:game.id,phase:game.phase,day:game.day,players:game.players.map((p:any)=>({userId:p.userId,name:currentUser(p.userId).displayName,alive:p.alive,role:p.userId===(req.body?.userId??'u_demo')?p.role:undefined}))};});
 app.get<{Params:{gameId:string};Querystring:{userId?:string}}>('/api/v1/games/:gameId',async(req,reply)=>{const g=games.find(x=>x.id===req.params.gameId);if(!g)return reply.code(404).send({error:'GAME_NOT_FOUND'});const viewer=g.players.find(p=>p.userId===req.query.userId);const {nightActions,...publicGame}=g;return {...publicGame,nightActions:req.query.userId&&nightActions[req.query.userId]?{[req.query.userId]:nightActions[req.query.userId]}:{},players:g.players.map(p=>({userId:p.userId,name:currentUser(p.userId).displayName,alive:p.alive,role:p.userId===req.query.userId||g.phase==='FINISHED'?p.role:undefined,sheriffBullets:p.userId===req.query.userId&&p.role==='SHERIFF'?p.sheriffBullets:undefined})),sheriffIntel:viewer?.role==='SHERIFF'&&g.sheriffIntel?.day===g.day?g.sheriffIntel:undefined,votes:Object.keys(g.votes).length};});
 app.post<{Params:{gameId:string};Body:{userId:string;targetId:string;action?:'SHOOT'|'CHECK'|'KILL'|'HEAL'|'PASS'}}>('/api/v1/games/:gameId/action',async(req,reply)=>{
  const g=games.find(x=>x.id===req.params.gameId);if(!g)return reply.code(404).send({error:'GAME_NOT_FOUND'});
  const actor=g.players.find(p=>p.userId===req.body.userId);
  const isPass=actor?.role==='SHERIFF'&&req.body.action==='PASS';
  const target=isPass?undefined:g.players.find(p=>p.userId===req.body.targetId);
  if(g.phase!=='NIGHT')return reply.code(409).send({error:'NOT_NIGHT'});
  if(!actor?.alive||(!isPass&&(!target?.alive||actor.userId===target?.userId)))return reply.code(400).send({error:'INVALID_PLAYER'});
  if(g.nightActions[actor.userId])return reply.code(409).send({error:'ACTION_ALREADY_SUBMITTED'});
  const role=actor.role;let kind='';
  if(role==='MAFIA'||role==='DON'){if(target!.role==='MAFIA'||target!.role==='DON')return reply.code(400).send({error:'INVALID_TARGET'});kind='KILL';}
  else if(role==='DOCTOR')kind='HEAL';
  else if(role==='DETECTIVE')kind='CHECK';
  else if(role==='SHERIFF'){if(req.body.action==='PASS')kind='PASS';else if(req.body.action==='SHOOT'){if((actor.sheriffBullets??0)<=0)return reply.code(409).send({error:'NO_BULLETS',message:'Mirshabning o‘qlari tugagan'});actor.sheriffBullets=spendSheriffBullet(actor.sheriffBullets??0);kind='SHOOT';}else return reply.code(400).send({error:'SHOOT_ACTION_REQUIRED'});}
  else return reply.code(403).send({error:'ROLE_CANNOT_ACT'});
  g.nightActions[actor.userId]={action:kind,targetId:target?.userId??''};
  for(const bot of g.players.filter(p=>p.alive&&p.userId.startsWith('bot_')&&['MAFIA','DON','DOCTOR','DETECTIVE','SHERIFF'].includes(p.role)&&!g.nightActions[p.userId])){const choices=g.players.filter(p=>p.alive&&p.userId!==bot.userId);if(choices.length){const pick=choices[Math.floor(Math.random()*choices.length)];g.nightActions[bot.userId]={action:bot.role==='MAFIA'||bot.role==='DON'?'KILL':bot.role==='DOCTOR'?'HEAL':'CHECK',targetId:pick.userId};if(bot.role==='DETECTIVE'&&g.expertSettings?.sheriffSeesDetectiveTarget)g.sheriffIntel={checkedPlayerId:pick.userId,day:g.day};}}
  let result:any={ok:true,submitted:true};
  if(kind==='CHECK'){result={...result,targetId:target!.userId,isMafia:target!.role==='MAFIA'||target!.role==='DON'};if(role==='DETECTIVE'&&g.expertSettings?.sheriffSeesDetectiveTarget){g.sheriffIntel={checkedPlayerId:target!.userId,day:g.day};}}
  const actors=g.players.filter(p=>p.alive&&['MAFIA','DON','DOCTOR','DETECTIVE','SHERIFF'].includes(p.role));
  const submitted=actors.filter(p=>g.nightActions[p.userId]);
  if(submitted.length===actors.length){
    const kill=Object.values(g.nightActions).find(a=>a.action==='KILL'||a.action==='SHOOT');
    const heal=Object.values(g.nightActions).find(a=>a.action==='HEAL');
    if(kill&&kill.targetId!==heal?.targetId){const victim=g.players.find(p=>p.userId===kill.targetId);if(victim)victim.alive=false;g.log.push('Tun: bir o‘yinchi chiqarildi.');}
    else g.log.push('Tun: barcha o‘yinchilar omon qoldi.');
    g.nightActions={};winCheck(g);if(!g.winner)g.phase='DAY';
    result={...result,nightResolved:true,phase:g.phase,winner:g.winner};
  }
  return result;
 });
 app.post<{Params:{gameId:string};Body:{userId:string;targetId:string}}>('/api/v1/games/:gameId/vote',async(req,reply)=>{
  const g=games.find(x=>x.id===req.params.gameId);if(!g)return reply.code(404).send({error:'GAME_NOT_FOUND'});
  if(g.phase!=='DAY'&&g.phase!=='VOTING')return reply.code(409).send({error:'VOTING_CLOSED'});
  const p=g.players.find(x=>x.userId===req.body.userId),t=g.players.find(x=>x.userId===req.body.targetId);
  if(!p?.alive||!t?.alive||p.userId===t.userId)return reply.code(400).send({error:'INVALID_VOTE'});
  if(g.votes[p.userId])return reply.code(409).send({error:'VOTE_ALREADY_SUBMITTED',message:'Siz ovoz berib bo‘lgansiz'});
  g.phase='VOTING';g.votes[p.userId]=t.userId;
  const alive=g.players.filter(x=>x.alive),count=Object.keys(g.votes).length;
  const submittedVotes=count;
  if(count>=alive.length){
    const tally:Record<string,number>={};Object.values(g.votes).forEach(id=>tally[id]=(tally[id]??0)+1);
    const max=Math.max(...Object.values(tally));const leaders=Object.keys(tally).filter(id=>tally[id]===max);
    if(leaders.length===1){const out=g.players.find(x=>x.userId===leaders[0]);if(out){const resolution=resolveExpertVote(out.userId,out.role as any,!!out.bullyImmunityAvailable,{bullyVoteImmunity:!!g.expertSettings?.bullyVoteImmunity});if(resolution.bullyImmunityUsed){out.bullyImmunityAvailable=false;g.log.push('Bezori bir martalik himoyasidan foydalandi va o‘yinda qoldi.');}else{out.alive=false;g.log.push('Ovoz berish yakunlandi: o‘yinchi chiqarildi.');}}}
    else g.log.push('Ovozlar teng bo‘ldi. Hech kim chiqarilmadi.');
    g.votes={};winCheck(g);if(!g.winner){g.phase='NIGHT';g.day++;g.nightActions={};}
  }
  return {ok:true,votes:submittedVotes,required:alive.length,phase:g.phase,winner:g.winner};
 });
 app.post<{Params:{gameId:string};Body:{userId:string}}>('/api/v1/games/:gameId/advance',async(req,reply)=>{
  const g=games.find(x=>x.id===req.params.gameId);if(!g)return reply.code(404).send({error:'GAME_NOT_FOUND'});
  const room=rooms.find(x=>x.id===g.roomId);if(room?.hostId!==req.body.userId)return reply.code(403).send({error:'HOST_ONLY'});
  if(g.phase==='NIGHT')return reply.code(409).send({error:'NIGHT_ACTIONS_PENDING',message:'Tungi rollar harakatini tugatishi kerak'});
  if(g.phase==='DAY')g.phase='VOTING';
  else if(g.phase==='VOTING')return reply.code(409).send({error:'VOTES_PENDING',message:'Ovoz berish tugashini kuting'});
  else return reply.code(409).send({error:'GAME_FINISHED'});
  return {phase:g.phase,day:g.day};
 });
 app.post<{Body:{from:string;to:string}}>('/api/v1/friends/request',async(req)=>{friendships.push({from:req.body.from,to:req.body.to,status:'PENDING'});return {ok:true};});
 app.post<{Body:{from:string;to:string}}>('/api/v1/friends/accept',async(req)=>{const f=friendships.find(x=>x.from===req.body.from&&x.to===req.body.to);if(f)f.status='ACCEPTED';return {ok:!!f};});
 app.post<{Body:{from:string;target:string;reason:string}}>('/api/v1/reports',async(req)=>{const r={id:'report_'+Date.now(),from:req.body.from,target:req.body.target,reason:req.body.reason,status:'OPEN' as const};reports.unshift(r);return r;});
 app.get('/api/v1/economy/catalog',async()=>({wallets,gifts:giftCatalog}));
 app.post<{Body:{userId:string;giftId:string;to:string}}>('/api/v1/economy/gift',async(req,reply)=>{const gift=giftCatalog.find(x=>x.id===req.body.giftId);if(!gift)return reply.code(404).send({error:'GIFT_NOT_FOUND'});const balance=wallets[req.body.userId]??0;if(balance<gift.price)return reply.code(400).send({error:'INSUFFICIENT_COINS'});wallets[req.body.userId]=balance-gift.price;transactions.unshift({id:'tx_'+Date.now(),userId:req.body.userId,kind:'GIFT:'+gift.id,amount:-gift.price,createdAt:new Date().toISOString()});return {ok:true,balance:wallets[req.body.userId]};});
 app.get('/api/v1/admin/features',async(req,reply)=>{if(!isAdmin(req))return reply.code(401).send({error:'ADMIN_REQUIRED'});return features;});
 app.patch<{Params:{featureKey:string};Body:{mode?:'FREE'|'PRO_ONLY'|'TEMPORARILY_FREE'|'DISABLED';freeUntil?:string|null}}>('/api/v1/admin/features/:featureKey',async(req,reply)=>{if(!isAdmin(req))return reply.code(401).send({error:'ADMIN_REQUIRED'});const f=features.find(x=>x.featureKey===req.params.featureKey);if(!f)return reply.code(404).send({error:'FEATURE_NOT_FOUND'});if(req.body?.mode)f.mode=req.body.mode;if('freeUntil'in(req.body??{}))f.freeUntil=req.body.freeUntil??null;audit.unshift({id:String(Date.now()),adminId:'demo-admin',target:f.featureKey,action:'feature:'+f.mode,at:new Date().toISOString()});return f;});
 app.post<{Params:{userId:string};Body:{days?:number|null;pro?:boolean}}>('/api/v1/admin/users/:userId/pro',async(req,reply)=>{if(!isAdmin(req))return reply.code(401).send({error:'ADMIN_REQUIRED'});const u=users.find(x=>x.id===req.params.userId);if(!u)return reply.code(404).send({error:'USER_NOT_FOUND'});const days=req.body?.days;if(req.body?.pro!==false&&days!==undefined&&days!==null&&(!Number.isInteger(days)||days<1||days>3650))return reply.code(400).send({error:'INVALID_PRO_DURATION',message:'PRO muddati 1–3650 kun oralig‘ida butun son bo‘lishi kerak'});u.isPro=req.body?.pro!==false;u.proUntil=u.isPro&&days?new Date(Date.now()+days*86400000).toISOString():null;audit.unshift({id:String(Date.now()),adminId:'demo-admin',target:u.id,action:u.isPro?'grant-pro':'revoke-pro',at:new Date().toISOString()});return u;});
 app.get('/api/v1/admin/audit',async(req,reply)=>{if(!isAdmin(req))return reply.code(401).send({error:'ADMIN_REQUIRED'});return audit;});
 app.get('/api/v1/admin/reports',async(req,reply)=>{if(!isAdmin(req))return reply.code(401).send({error:'ADMIN_REQUIRED'});return reports;});
 app.post<{Params:{reportId:string}}>('/api/v1/admin/reports/:reportId/resolve',async(req,reply)=>{if(!isAdmin(req))return reply.code(401).send({error:'ADMIN_REQUIRED'});const r=reports.find(x=>x.id===req.params.reportId);if(!r)return reply.code(404).send({error:'REPORT_NOT_FOUND'});r.status='RESOLVED';return r;});
}