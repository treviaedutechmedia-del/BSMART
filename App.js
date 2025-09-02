
// ---------- SUPABASE + LOTTIE NOTES ----------
// supabaseClient.js added in project root. Replace the URL & KEY with your project's values.
// Add Lottie animations by placing `*.json` files in assets/lottie/ and using `lottie-react-native`.


import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, LayoutAnimation, Platform, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View, TextInput, FlatList } from 'react-native';
import { Audio } from 'expo-av';

const { width } = Dimensions.get('window');

function randInt(min, max) { return Math.floor(Math.random()*(max-min+1))+min; }

// Simple confetti using animated dots
function Confetti({ trigger }) {
  const NUM = 18;
  const dots = new Array(NUM).fill(0);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {dots.map((_, i) => {
        const anim = useRef(new Animated.Value(0)).current;
        useEffect(() => {
          if (!trigger) return;
          Animated.timing(anim, { toValue: 1, duration: 900 + i*30, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => anim.setValue(0));
        }, [trigger]);
        const startX = width/2;
        const translateX = anim.interpolate({ inputRange:[0,1], outputRange: [0, (Math.random()-0.5)*width*0.9] });
        const translateY = anim.interpolate({ inputRange:[0,1], outputRange: [0, 800] });
        const rotate = anim.interpolate({ inputRange:[0,1], outputRange: ['0deg', `${Math.random()*360}deg`] });
        const size = 8 + Math.random()*16;
        const color = ['#FF6B6B','#FFD93D','#6BCB77','#4D96FF'][i%4];
        return <Animated.View key={i} style={{position:'absolute', left:startX, top:80, transform:[{translateX},{translateY},{rotate}], width:size, height:size*0.7, borderRadius:3, backgroundColor:color, opacity: anim.interpolate({inputRange:[0,0.6,1], outputRange:[1,0.9,0]})}} />;
      })}
    </View>
  );
}

// Simple chime (no real tone generation, placeholder)
async function playTone() {
  try {
    const { sound } = await Audio.Sound.createAsync(require('./assets/silence.mp3'));
    await sound.playAsync();
    setTimeout(()=>sound.unloadAsync(), 400);
  } catch (e) { }
}

// MathRace mini-game
function MathRace({ onWin, onClose }) {
  const [q, setQ] = useState({ text:'', correct:0, opts:[] });
  const [score, setScore] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const [timeLeft, setTimeLeft] = useState(30);
  const [trigger, setTrigger] = useState(0);

  useEffect(()=>{ newQ(); const t=setInterval(()=>setTimeLeft(s=>{ if(s<=1){ clearInterval(t); onWin(score); return 0;} return s-1; }),1000); return ()=>clearInterval(t); },[]);

  function newQ(){
    const a=randInt(1,12), b=randInt(1,12);
    const correct=a+b; const opts=new Set([correct]);
    while(opts.size<4) opts.add(randInt(Math.max(1,correct-6), correct+6));
    setQ({text:`${a}+${b}=?`, correct, opts: Array.from(opts).sort(()=>Math.random()-0.5)});
  }
  function choose(ans){
    const correct = ans===q.correct;
    const delta = correct?15:5;
    Animated.timing(progress,{ toValue: Math.min(1,(score+delta)/150), duration: correct?500:300, easing:Easing.out(Easing.quad), useNativeDriver:true }).start();
    setScore(s=>s+delta);
    if(correct && Math.random()>0.6){ setTrigger(t=>t+1); }
    newQ();
  }
  const carLeft = progress.interpolate({ inputRange:[0,1], outputRange:[8, width-120] });

  return (
    <View style={styles.modal}>
      <Confetti trigger={trigger} />
      <Text style={styles.modalTitle}>Math Race</Text>
      <View style={styles.raceTrack}>
        <Animated.View style={[styles.car, { transform: [{ translateX: carLeft }] }]}><Text style={{color:'#fff',fontWeight:'700'}}>🚗</Text></Animated.View>
      </View>
      <View style={{marginTop:12, alignItems:'center'}}>
        <Text style={styles.questionText}>{q.text}</Text>
        <View style={{flexDirection:'row', marginTop:8, flexWrap:'wrap', justifyContent:'center'}}>
          {q.opts.map(o => <TouchableOpacity key={o} style={styles.optBtn} onPress={()=>choose(o)}><Text style={{fontSize:16,fontWeight:'700'}}>{o}</Text></TouchableOpacity>)}
        </View>
      </View>
      <View style={{marginTop:14, flexDirection:'row', justifyContent:'space-between', width:'100%'}}><Text style={{color:'#444'}}>Time: {timeLeft}s</Text><Text style={{color:'#444'}}>Score: {score}</Text></View>
      <View style={{marginTop:12, flexDirection:'row', gap:8}}>
        <TouchableOpacity style={styles.button} onPress={()=>{ onWin(score); }}><Text style={styles.buttonText}>Finish</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.button, {backgroundColor:'#eee'}]} onPress={onClose}><Text style={[styles.buttonText, {color:'#333'}]}>Close</Text></TouchableOpacity>
      </View>
    </View>
  );
}

// WordPuzzle: simple shuffle letters to form word
function WordPuzzle({ word, onWin, onClose }) {
  const letters = word.split('');
  const [tiles, setTiles] = useState(() => letters.map((l,i) => ({ id:i, l } )).sort(()=>Math.random()-0.5));
  function swap(i,j){ const copy=[...tiles]; const t=copy[i]; copy[i]=copy[j]; copy[j]=t; setTiles(copy); }
  function check(){ if(tiles.map(t=>t.l).join('')===word){ onWin(80); } }
  return (
    <View style={styles.modal}>
      <Text style={styles.modalTitle}>Word Puzzle</Text>
      <Text style={{textAlign:'center', marginVertical:8}}>Arrange letters to form the word</Text>
      <View style={{flexDirection:'row', justifyContent:'center', flexWrap:'wrap'}}>
        {tiles.map((t,i)=> <TouchableOpacity key={t.id} style={styles.tile} onPress={()=>{ if(i<tiles.length-1) swap(i,i+1); else swap(i,0); }}>{t.l}</TouchableOpacity>)}
      </View>
      <View style={{marginTop:12, flexDirection:'row', gap:8}}>
        <TouchableOpacity style={styles.button} onPress={check}><Text style={styles.buttonText}>Check</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.button, {backgroundColor:'#eee'}]} onPress={onClose}><Text style={[styles.buttonText, {color:'#333'}]}>Close</Text></TouchableOpacity>
      </View>
    </View>
  );
}

// MemoryFlip: match pairs
function MemoryFlip({ onWin, onClose }) {
  const pairs = ['cat','dog','sun','moon','star','tree'].slice(0,4);
  const deck = [...pairs, ...pairs].map((v,i)=>({id:i, v, open:false, matched:false})).sort(()=>Math.random()-0.5);
  const [cards, setCards] = useState(deck);
  const [sel, setSel] = useState([]);
  useEffect(()=>{ if(sel.length===2){ const [a,b]=sel; if(cards[a].v===cards[b].v){ const copy=cards.map((c,i)=> i===a||i===b ? {...c, matched:true}:c); setCards(copy); setSel([]); const matchedCount=copy.filter(c=>c.matched).length; if(matchedCount===copy.length){ onWin(100);} } else { setTimeout(()=>setSel([]),700); } } },[sel]);

  function flip(i){ if(cards[i].matched) return; if(sel.includes(i)) return; setSel(s=> [...s, i]); }

  return (
    <View style={styles.modal}>
      <Text style={styles.modalTitle}>Memory Match</Text>
      <View style={{flexDirection:'row', flexWrap:'wrap', justifyContent:'center', marginVertical:12}}>
        {cards.map((c,i)=> <TouchableOpacity key={c.id} style={[styles.card, c.matched?{backgroundColor:'#c7f9cc'}:{}]} onPress={()=>flip(i)}><Text>{sel.includes(i) || c.matched ? c.v : '❓'}</Text></TouchableOpacity>)}
      </View>
      <View style={{flexDirection:'row', gap:8}}><TouchableOpacity style={styles.button} onPress={()=>onClose()}><Text style={styles.buttonText}>Close</Text></TouchableOpacity></View>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('map'); // map | game
  const [coins, setCoins] = useState(200);
  const [xp, setXp] = useState(420);
  const [level, setLevel] = useState(2);
  const [open, setOpen] = useState(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [petStage, setPetStage] = useState(0);

  function reward(score){
    const earnedCoins = Math.floor(score/2);
    const earnedXp = Math.floor(score/1.5);
    setCoins(c=>c+earnedCoins);
    setXp(x=>{ const nx = x+earnedXp; if(nx>=1000){ setLevel(l=>l+1); setConfettiKey(k=>k+1); setPetStage(p=>Math.min(2,p+1)); return nx-1000;} return nx; });
    setOpen(null);
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Confetti trigger={confettiKey} />
      <View style={styles.topRow}>
        <View style={{flexDirection:'row', alignItems:'center', gap:8}}>
          <View style={[styles.avatar, {backgroundColor:'#7c3aed'}]}><Text style={{color:'#fff', fontWeight:'700'}}>U</Text></View>
          <View><Text style={{fontWeight:'700'}}>Player</Text><Text style={{color:'#666', fontSize:12}}>Lvl {level} • XP {xp}/1000</Text></View>
        </View>
        <View style={{flexDirection:'row', alignItems:'center', gap:12}}>
          <View style={{alignItems:'center'}}><Text style={{fontWeight:'700'}}>{coins}</Text><Text style={{fontSize:12,color:'#666'}}>Coins</Text></View>
          <View style={{alignItems:'center'}}><Text style={{fontWeight:'700'}}>{petStage===0?'🐣':petStage===1?'🐶':'🐉'}</Text><Text style={{fontSize:12,color:'#666'}}>Pet</Text></View>
        </View>
      </View>

      <View style={styles.mapWrap}>
        <Text style={styles.h1}>Knowledge Map</Text>
        <Text style={{color:'#666', marginBottom:8}}>Tap a level to play a mini-game</Text>
        <View style={styles.levelsRow}>
          <TouchableOpacity style={[styles.levelCard, {backgroundColor:'#c7f9cc'}]} onPress={()=>{ setOpen('math'); setScreen('game'); }}>
            <Text style={{fontSize:20, fontWeight:'800'}}>🌳</Text><Text style={{fontWeight:'700', marginTop:8}}>Math Forest</Text><Text style={{color:'#555', marginTop:4}}>Easy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.levelCard, {backgroundColor:'#dbeafe'}]} onPress={()=>{ setOpen('word'); setScreen('game'); }}>
            <Text style={{fontSize:20, fontWeight:'800'}}>🏰</Text><Text style={{fontWeight:'700', marginTop:8}}>Word Castle</Text><Text style={{color:'#555', marginTop:4}}>Medium</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.levelCard, {backgroundColor:'#fff1db'}]} onPress={()=>{ setOpen('memory'); setScreen('game'); }}>
            <Text style={{fontSize:20, fontWeight:'800'}}>🚀</Text><Text style={{fontWeight:'700', marginTop:8}}>Space Lab</Text><Text style={{color:'#555', marginTop:4}}>Hard</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.navBtn} onPress={()=>{ setOpen('math'); setScreen('game'); }}><Text>Play</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navBtn} onPress={()=>{ setCoins(c=>c+20); setXp(x=>x+10); setConfettiKey(k=>k+1); }}><Text>Collect</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navBtn} onPress={()=>{ /* open shop stub */ setCoins(c=>Math.max(0,c-50)); setPetStage(p=>Math.min(2,p+1)); }}><Text>Shop</Text></TouchableOpacity>
      </View>

      {open==='math' && <MathRace onWin={(s)=>{ reward(s); setScreen('map'); }} onClose={()=>{ setOpen(null); setScreen('map'); }} />}
      {open==='word' && <WordPuzzle word={'APPLE'} onWin={(s)=>{ reward(s); setScreen('map'); }} onClose={()=>{ setOpen(null); setScreen('map'); }} />}
      {open==='memory' && <MemoryFlip onWin={(s)=>{ reward(s); setScreen('map'); }} onClose={()=>{ setOpen(null); setScreen('map'); }} />}

    </SafeAreaView>
  );
}

const styles = { container:{flex:1, backgroundColor:'#FEF3C7', padding:12}, topRow:{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}, avatar:{width:44, height:44, borderRadius:12, backgroundColor:'#f97316', alignItems:'center', justifyContent:'center'}, mapWrap:{marginTop:14}, h1:{fontSize:22, fontWeight:'900', marginBottom:6}, levelsRow:{flexDirection:'row', justifyContent:'space-between'}, levelCard:{width: (width/3)-18, borderRadius:14, padding:12, alignItems:'center', justifyContent:'center', elevation:3}, footer:{position:'absolute', bottom:16, left:12, right:12, flexDirection:'row', justifyContent:'space-around'}, navBtn:{backgroundColor:'#fff', padding:12, borderRadius:12, elevation:2, width:100, alignItems:'center'}, modal:{backgroundColor:'#fff', marginTop:12, padding:14, borderRadius:14, elevation:4, width:'100%'}, modalTitle:{fontSize:18, fontWeight:'900', textAlign:'center'}, raceTrack:{height:84, borderRadius:12, backgroundColor:'#eef2ff', marginTop:12, overflow:'hidden', justifyContent:'center'}, car:{width:56, height:36, borderRadius:10, backgroundColor:'#111827', alignItems:'center', justifyContent:'center', position:'absolute', left:8}, questionText:{fontSize:20, fontWeight:'900'}, optBtn:{backgroundColor:'#fff', paddingHorizontal:14, paddingVertical:10, borderRadius:12, marginHorizontal:6, marginVertical:6, elevation:2}, button:{backgroundColor:'#111827', padding:10, borderRadius:12, paddingHorizontal:16}, buttonText:{color:'#fff', fontWeight:'700'}, tile:{backgroundColor:'#fff', padding:12, margin:6, borderRadius:8, elevation:2, minWidth:42, alignItems:'center', justifyContent:'center'}, card:{backgroundColor:'#fff', padding:12, margin:6, borderRadius:8, minWidth:76, alignItems:'center', justifyContent:'center'} };
