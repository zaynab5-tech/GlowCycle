import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Alert,BackHandler,Pressable,ScrollView,Text,TextInput,View} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import Store from '@react-native-async-storage/async-storage';
// Is "reduce motion" turned on in the phone?
let calm=false;AccessibilityInfo?.isReduceMotionEnabled?.().then(v=>calm=v);
// Moves a value smoothly to its end
const run=(v,toValue,duration=250)=>Animated.timing(v,{toValue,duration:calm?0:duration,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start();
// Flower grows a little each time its points change
const Grow=({p,children})=>{const v=useState(()=>new Animated.Value(0.8))[0];useEffect(()=>{v.setValue(0.8);Animated.spring(v,{toValue:1,friction:4,useNativeDriver:true}).start()},[p]);return <Animated.View style={{transform:[{scale:calm?1:v}]}}>{children}</Animated.View>};
// Small party when a habit is finished
const Party=()=>{const v=useState(()=>new Animated.Value(0))[0];useEffect(()=>{run(v,1,1400)},[]);if(calm)return null;return <View pointerEvents="none" style={{position:'absolute',top:'45%',left:0,right:0,alignItems:'center'}}>{['🌸','✨','🌼','🎉','🌷','💧'].map((e,i)=><Animated.Text key={i} style={{position:'absolute',fontSize:34,opacity:v.interpolate({inputRange:[0,0.7,1],outputRange:[1,1,0]}),transform:[{translateX:v.interpolate({inputRange:[0,1],outputRange:[0,(i-2.5)*60]})},{translateY:v.interpolate({inputRange:[0,1],outputRange:[0,i%2?-180:-110]})}]}}>{e}</Animated.Text>)}</View>};
const day=(n=0)=>new Date(Date.now()-n*864e5).toDateString();
const START={user:null,routine:[{n:'Gentle cleanser',when:'AM'},{n:'Hydrating moisturiser',when:'AM'},{n:'SPF 50 sunscreen',when:'AM'}],goal:8,water:{},sleep:{},mood:{},pts:{Skincare:0,Water:0,Sleep:0,Mood:0},rest:false};
const T={color:'#2d2229',fontSize:16,marginVertical:4},H={...T,fontSize:26,fontWeight:'700',marginBottom:12};
const COL={Skincare:'#c2185b',Water:'#0a6c91',Sleep:'#6a3fd0',Mood:'#1b7a43'};
const Flower=({k,p})=><View accessibilityLabel={k+' flower'} style={{alignItems:'center',height:96,justifyContent:'flex-end'}}>
{p>=30?<View style={{width:p>=60?36:20,height:p>=60?36:28,borderRadius:18,backgroundColor:COL[k],borderWidth:p>=60?10:0,borderColor:{Skincare:'#ff8fbc',Water:'#7fd6ff',Sleep:'#b99cff',Mood:'#ffd84d'}[k]}}/>:null}
<View style={{width:4,height:p>0?26:8,backgroundColor:'#1b7a43'}}/><View style={{width:46,height:30,backgroundColor:'#ff9f68',borderBottomLeftRadius:12,borderBottomRightRadius:12}}/></View>;
const Card=({children})=><View style={{backgroundColor:'#fff',borderColor:'#ffc2dc',borderWidth:1,borderRadius:16,padding:14,marginVertical:6}}>{children}</View>;
const Btn=({t,on,alt,a})=>{const z=useState(()=>new Animated.Value(1))[0];return <Animated.View style={{transform:[{scale:z}]}}><Pressable onPressIn={()=>run(z,0.96,100)} onPressOut={()=>run(z,1,160)} accessibilityRole="button" accessibilityLabel={a||t} onPress={on} style={({pressed})=>({minHeight:48,justifyContent:'center',alignItems:'center',borderRadius:24,paddingHorizontal:18,marginVertical:4,backgroundColor:alt?'#e6dcff':'#c2185b',opacity:pressed?0.7:1})}><Text style={{fontSize:16,fontWeight:'600',color:alt?'#2d2229':'#fff'}}>{t}</Text></Pressable></Animated.View>};
const Field=({label,...p})=><View><Text style={T}>{label}</Text><TextInput accessibilityLabel={label} style={{borderWidth:1,borderColor:'#7a6a73',borderRadius:10,padding:12,backgroundColor:'#fff',color:'#2d2229'}} {...p}/></View>;
// Easy names shown on screen (saved data stays the same)
const NAME={Login:'Sign in',Dashboard:'Home',History:'My week'};
const SLEEP={Restful:'Slept well',Light:'Light sleep',Interrupted:'Woke up often'};
const ICON={Dashboard:'🏠',Garden:'🌷',History:'📅',Tips:'💡',Settings:'⚙️'};
// Short help at the top of each screen
const HELP={Login:'Fill in the 3 boxes, then tap Continue.',Skincare:'Tap "Mark done" after each step. You can add your own steps below.',Water:'Tap the button each time you drink one glass.',Sleep:'Set your two times with − and +, pick how you slept, then save.',Mood:'Tap how you feel, then save.',Garden:'Each habit grows its own flower.',History:'What you did in the last 7 days.',Tips:'Small ideas to help you.',Settings:'Change your name, try the demo or log out.'};
// "Today", "Yesterday" or a short date
const label=n=>n===0?'Today':n===1?'Yesterday':day(n).slice(0,10);
// Turns minutes into a clock time, like 11:00 PM
const clock=m=>`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')} ${m<720?'AM':'PM'}`;
// Time chooser with buttons, so no typing is needed
const Time=({title,v,set})=><Card><Text style={T}>{title}</Text><Text style={{...H,textAlign:'center'}}>{clock(v)}</Text>
{[['Hour',60],['Minutes',5]].map(([n,x])=><View key={n} style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Btn alt t="−" a={'Less '+n} on={()=>set((v-x+1440)%1440)}/><Text style={T}>{n}</Text><Btn alt t="+" a={'More '+n} on={()=>set((v+x)%1440)}/></View>)}</Card>;
function Main(){
const [S,setS]=useState(null),[stack,setStack]=useState(['Welcome']),[f,setF]=useState({}),[msg,setMsg]=useState(''),[undo,setUndo]=useState(null);
const page=stack[stack.length-1];
const go=p=>{setF({});setMsg('');setUndo(null);setStack(s=>[...s,p])};
const back=()=>{setF({});setMsg('');setUndo(null);setStack(s=>s.slice(0,-1))};
useEffect(()=>{Store.getItem('gc').then(v=>{const d={...START,...JSON.parse(v||'{}')};setS(d);if(d.user)setStack(['Dashboard'])}).catch(()=>setS(START))},[]);
useEffect(()=>{const h=BackHandler.addEventListener('hardwareBackPress',()=>{if(stack.length<2)return false;back();return true});return()=>h.remove()},[stack]);
const wins=S?[S.routine.length>0&&S.routine.every(r=>r.done===day()),(S.water[day()]||0)>=S.goal,!!S.sleep[day()],!!S.mood[day()]].filter(Boolean).length:null;
const last=useRef(null),[party,setParty]=useState(0);
useEffect(()=>{if(last.current!==null&&wins>last.current)setParty(n=>n+1);last.current=wins},[wins]);
if(!S)return <Text style={H}>Loading…</Text>;
const save=(n,m='Saved.')=>{setS(n);setMsg(m);setUndo(null);Store.setItem('gc',JSON.stringify(n)).catch(()=>setMsg('Could not save on this phone.'))};
const grow=(n,k,p)=>({...n,rest:p>0?false:n.rest,pts:{...n.pts,[k]:Math.max(0,n.pts[k]+p)}});
const field=(k,label,extra)=><Field label={label} value={f[k]||''} onChangeText={v=>setF({...f,[k]:v})} {...extra}/>;
const glasses=S.water[day()]||0;
const add=()=>{const n=(f.n||'').trim();if(!n)return setMsg('Enter a step or product name.');const item={n,when:f.when||'AM'};save({...S,routine:f.edit===undefined?[...S.routine,item]:S.routine.map((x,i)=>i===f.edit?{...x,...item}:x)},f.edit===undefined?'Step added.':'Step updated.');setF({})};
const del=(key,i)=>Alert.alert('Delete this item?','',[{text:'Cancel'},{text:'Delete',style:'destructive',onPress:()=>{save({...S,[key]:S[key].filter((_,j)=>j!==i)},'Deleted.');setUndo(S)}}]);
const water=d=>{const n=glasses+d;if(n<0||n>20)return;save(grow({...S,water:{...S.water,[day()]:n}},'Water',5*d))};
const week=fn=>[0,1,2,3,4,5,6].map(n=><Card key={n}><Text style={T}>{label(n)}: {fn(day(n))}</Text></Card>);
const garden=<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>{Object.entries(S.pts).map(([k,p])=><View key={k} style={{width:'48%'}}><Card><Grow p={p}><Flower k={k} p={p}/></Grow><Text style={{...T,textAlign:'center'}}>{k}{'\n'}{p>=60?'Bloom':p>=30?'Bud':p>0?'Sprout':'Seed'}, {p} pts{S.rest?'\nResting':''}</Text></Card></View>)}</View>;
let body;
if(page==='Welcome')body=<><Text style={{fontSize:64}}>🌸</Text><Text style={H}>GlowCycle</Text><Text style={T}>Track skincare, water, sleep and mood. Your flowers grow as you go. Missed a day? They wait for you.</Text><Btn t="Get started" on={()=>go('Login')}/><Btn alt t="Try the app without an account" on={()=>{save({...S,user:'Maya'},'');setStack(['Dashboard'])}}/></>;
if(page==='Login')body=<>{field('name','Your name',{placeholder:'Example: Maya'})}{field('email','Your email',{placeholder:'you@uni.edu',keyboardType:'email-address',autoCapitalize:'none'})}{field('pw','Password (6 or more letters or numbers)',{secureTextEntry:true})}<Btn t="Continue" on={()=>{const name=(f.name||'').trim();if(!name)return setMsg('Enter your name.');if(!/^\S+@\S+\.\S+$/.test(f.email||''))return setMsg('Enter an email like you@uni.edu.');if((f.pw||'').length<6)return setMsg('Use at least 6 characters.');save({...S,user:name},'');setF({});setStack(['Dashboard'])}}/></>;
if(page==='Dashboard'){
const done=S.routine.filter(r=>r.done===day()).length;
// [screen, finished?, progress text]
const tasks=[['Skincare',S.routine.length>0&&done===S.routine.length,`${done} of ${S.routine.length} steps`],['Water',glasses>=S.goal,`${glasses} of ${S.goal} glasses`],['Sleep',!!S.sleep[day()],S.sleep[day()]?'saved':'not saved yet'],['Mood',!!S.mood[day()],S.mood[day()]?'saved':'not saved yet']];
const next=tasks.find(x=>!x[1]);
body=<><Text style={T}>Hello, {S.user}!</Text>
<Card><Text style={H}>{next?'Do this next: '+next[0]:'All done for today 🎉'}</Text>{next&&<Btn t={'Start '+next[0]} on={()=>go(next[0])}/>}</Card>
<Text style={T}>Today's list (tap any one)</Text>
{tasks.map(([p,ok,info],i)=><Btn key={p} alt t={`${ok?'✓':i+1+'.'} ${p}: ${info}`} on={()=>go(p)}/>)}
<Text style={T}>Your garden</Text>{garden}</>}
if(page==='Skincare')body=<>{field('n','Name of new step or product',{placeholder:'Example: Face wash'})}<Text style={T}>When do you use it?</Text><View style={{flexDirection:'row',gap:8}}>{['AM','PM'].map(w=><Btn key={w} t={w==='AM'?'Morning':'Night'} alt={(f.when||'AM')!==w} on={()=>setF({...f,when:w})}/>)}</View><Btn t={f.edit===undefined?'Add step':'Save changes'} on={add}/>{S.routine.length?S.routine.map((r,i)=>{const d=r.done===day();return <Card key={i}><Text style={T}>{r.n} ({r.when==='PM'?'Night':'Morning'})</Text><Btn t={d?'Done ✓':'Mark done'} alt={d} on={()=>save(grow({...S,routine:S.routine.map((x,j)=>j===i?{...x,done:d?null:day()}:x)},'Skincare',d?-6:6))}/><Btn alt t="Edit" on={()=>setF({n:r.n,when:r.when,edit:i})}/><Btn alt t="Delete" on={()=>del('routine',i)}/></Card>}):<Text style={T}>No steps yet. Add your first one.</Text>}</>;
if(page==='Water')body=<><Text style={H}>{glasses} of {S.goal} glasses</Text><Btn t="I drank 1 glass" on={()=>water(1)}/><Btn alt t="Undo 1 glass" on={()=>water(-1)}/><Text style={T}>How many glasses do you want each day?</Text><View style={{flexDirection:'row',gap:8}}>{[6,8,10].map(n=><Btn key={n} t={String(n)} alt={S.goal!==n} on={()=>save({...S,goal:n},'Goal saved.')}/>)}</View>{week(d=>(S.water[d]||0)+' glasses')}</>;
if(page==='Sleep'){
const bed=f.bed??1380, wake=f.wake??420; // start at 11 PM and 7 AM
const d=(wake-bed+1440)%1440; // minutes slept
body=<><Time title="I went to bed at" v={bed} set={v=>setF({...f,bed:v})}/><Time title="I woke up at" v={wake} set={v=>setF({...f,wake:v})}/>
<Text style={H}>You slept {Math.floor(d/60)}h {d%60}m</Text><Text style={T}>How was your sleep?</Text>
{Object.entries(SLEEP).map(([q,n])=><Btn key={q} t={n} alt={(f.q||'Restful')!==q} on={()=>setF({...f,q})}/>)}
<Btn t="Save sleep" on={()=>{if(d<60||d>960)return setMsg('Sleep must be between 1 and 16 hours.');save(grow({...S,sleep:{...S.sleep,[day()]:Math.floor(d/60)+'h '+d%60+'m, '+(f.q||'Restful')}},'Sleep',S.sleep[day()]?0:10))}}/>{week(x=>S.sleep[x]||'no entry')}</>}
if(page==='Mood')body=<>{['Sunny','Calm','Okay','Tired','Overwhelmed'].map(m=><Btn key={m} t={m} alt={f.m!==m} on={()=>setF({...f,m})}/>)}{field('note','Add a note if you want',{maxLength:200,placeholder:'Example: Busy day'})}<Btn t="Save mood" on={()=>{if(!f.m)return setMsg('Choose a mood.');save(grow({...S,mood:{...S.mood,[day()]:f.m+' '+(f.note||'')}},'Mood',S.mood[day()]?0:10));setStack(s=>[...s,'History'])}}/></>;
if(page==='Garden')body=<><Text style={T}>{S.rest?'Your flowers are resting. No points are lost.':'You get points when you finish habits. 30 points makes a bud, 60 makes a flower.'}</Text>{garden}<Btn t="See my week" on={()=>go('History')}/></>;
if(page==='History')body=week(d=>`${S.water[d]||0} glasses, sleep: ${S.sleep[d]||'none'}, mood: ${S.mood[d]||'none'}`);
if(page==='Tips')body=['Apply sunscreen as your last morning step.','Keep a bottle on your study desk.','Put your phone away before bed.','A missed day is a pause. Start again today.'].map(t=><Card key={t}><Text style={T}>{t}</Text></Card>);
if(page==='Settings')body=<>{field('name','New name')}<Btn t="Save name" on={()=>{const n=(f.name||'').trim();if(!n)return setMsg('Enter a name.');save({...S,user:n})}}/><Btn alt t="Demo: see what 3 missed days look like" on={()=>{save({...S,rest:true},'Flowers are resting.');setStack(s=>[...s,'Garden'])}}/><Btn alt t="Erase all data" on={()=>Alert.alert('Reset all data?','',[{text:'Cancel'},{text:'Reset',style:'destructive',onPress:()=>{save(START,'');setStack(['Welcome'])}}])}/><Btn alt t="Log out" on={()=>{save({...S,user:null},'');setStack(['Welcome'])}}/></>;
return <SafeAreaView style={{flex:1,backgroundColor:'#fff9ec'}}>
<View style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16}}>{stack.length>1&&<Btn alt t="Back" on={back}/>}<Text accessibilityRole="header" style={H}>{page==='Welcome'?'':NAME[page]||page}</Text></View>
<ScrollView key={page} contentContainerStyle={{padding:16}} keyboardShouldPersistTaps="handled">{HELP[page]&&<Text style={{...T,marginBottom:12}}>{HELP[page]}</Text>}{body}</ScrollView>
{msg?<View accessibilityLiveRegion="polite" style={{paddingHorizontal:16}}><Text style={{...T,fontWeight:'600'}}>{msg}</Text>{undo&&<Btn alt t="Undo" on={()=>save(undo,'Restored.')}/>}</View>:null}
{S.user&&<View style={{flexDirection:'row',justifyContent:'space-around',backgroundColor:'#ffd6e7'}}>{['Dashboard','Garden','History','Tips','Settings'].map(p=><Pressable key={p} accessibilityRole="tab" accessibilityState={{selected:page===p}} onPress={()=>{setF({});setMsg('');setUndo(null);setStack(p==='Dashboard'?['Dashboard']:['Dashboard',p])}} style={{minHeight:52,minWidth:56,justifyContent:'center',alignItems:'center'}}><Text style={{color:page===p?'#c2185b':'#2d2229',fontWeight:page===p?'700':'400',textAlign:'center'}}>{ICON[p]}{'\n'}{NAME[p]||p}</Text></Pressable>)}</View>}
{party>0&&<Party key={party}/>}
</SafeAreaView>}
export default function App(){return <SafeAreaProvider><Main/></SafeAreaProvider>}
