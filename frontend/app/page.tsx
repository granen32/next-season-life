'use client'
import {useEffect,useRef,useState} from 'react'
import {scene} from './scene'

type Option={label:string, changes:number[]}
type Game={stats:number[],log:string[],event:{title:string,story:string,options:Option[]}|null,ending:string|null}
type Origin={name:string,town:string,home:string,season:string}
type Album={seed:number,origin:Origin,ending:string,log:string[],stats:number[]}
type Save={seed?:number,album?:Album[],path:number[],ends:string[]}
const names=['자금','건강','관계','경험']
const colors=['#df9934','#df7564','#8e79be','#479582']
const messages:Record<string,string>={'네 계절이 고른 삶':'사람과 일, 내 몸을 두루 돌본 날들이 잔잔한 호수에 비친다.','마을의 선생님':'내가 배운 걸 나누러 가는 길에 반가운 얼굴들이 기다린다.','시간을 산 사람':'모아 둔 돈과 건강한 두 다리로 내일의 여행을 계획한다.','든든한 살림꾼':'오래 쌓아 온 여유 덕분에 다음 꿈을 고를 수 있다.','호숫길 산책자':'두 발로 호수 한 바퀴를 거뜬히 걷는다.','모두의 이웃':'생일상을 둘러싼 의자가 모자란다.','평생의 탐험가':'새 공책 첫 장에 다음에 배울 것을 적는다.'}
const key='season-v2'
const moments=[
  ['작은 손이 어른의 손가락을 꼭 쥔다.','혼자 한 발을 내디뎠다.','처음으로 내 이름을 불러 봤다.','창문에 김이 서리면 동그라미를 그린다.','노란 장화를 선물 받았다.'],
  ['내가 사는 거리의 이름을 외웠다.','앞니 하나가 빠졌다.','학교 가는 길을 혼자 걸었다.','짝꿍이 내 공책에 별을 그려 줬다.','마을 축제 포스터가 붙었다.'],
  ['친구와 비밀 암호를 만들었다.','오래 신던 운동화가 작아졌다.','교실 창가에서 첫눈을 봤다.','나만의 열쇠를 받았다.','집으로 가는 버스 시간이 바뀌었다.'],
  ['방에 작은 책상을 들였다.','좋아하는 노래를 밤새 들었다.','졸업 사진을 찍었다.','처음으로 이력서를 썼다.','첫 출근 전날, 알람을 세 개 맞췄다.']
]
const glimpses=['골목에 새 카페가 생겼다.','오래된 사진을 한 장 찾았다.','친구에게서 손편지가 왔다.','평소보다 일찍 눈이 떠졌다.','강가에 앉아 해가 지는 걸 봤다.','비 오는 날 창가에서 차를 마셨다.','옆집에 새 이웃이 이사 왔다.','달력에 작은 여행 계획을 적었다.','새벽 시장에서 꽃을 한 다발 샀다.','익숙한 길 대신 샛길로 걸었다.','멀리 사는 친구와 통화를 했다.']
function remember(data:Save){
  try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}
}
export default function Page(){
  const canvas=useRef<HTMLCanvasElement>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const [mode,setMode]=useState('book')
  const [game,setGame]=useState<Game>()
  const [origin,setOrigin]=useState<Origin>()
  const [busy,setBusy]=useState(true)
  const [error,setError]=useState(false)
  const [persist,setPersist]=useState(true)
  const [data,setData]=useState<Save>({path:[],ends:[]})
  const [age,setAge]=useState(0)
  const [speed,setSpeed]=useState(1)
  const [paused,pause]=useState(false)
  const [reading,setReading]=useState(false)
  const [view,setView]=useState<Album>()
  const n=data.path.length
  const target=origin?5+n*5:20+n*5
  const passing=!!origin&&age<target
  const season=(age+['봄','여름','가을','겨울'].indexOf(origin?.season||'봄'))%4
  async function play(next:Save,start?:number){
    setBusy(true);setError(false)
    try{
      const classic=next.seed===undefined
      const res=await fetch(classic?'/api/life':'/api/seasons',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(classic?next.path:{seed:next.seed,path:next.path}),signal:AbortSignal.timeout(30000)})
      if(!res.ok)throw Error()
      const body=await res.json()
      const result:Game=classic?body:body.game
      const ends=result.ending?[...new Set([...next.ends,result.ending])]:next.ends
      let album=next.album||[]
      if(!classic&&result.ending){
        const entry={seed:next.seed!,origin:body.origin,ending:result.ending,log:result.log,stats:result.stats}
        album=[entry,...album.filter(a=>a.seed!==entry.seed)].slice(0,10)
      }
      const updated={...next,ends,album}
      setOrigin(body.origin);setGame(result);setData(updated)
      setAge(classic?20+next.path.length*5:(start??(5+next.path.length*5)))
      setPersist(remember(updated))
    }catch{setError(true)}finally{setBusy(false)}
  }
  useEffect(()=>{
    try{
      const old=JSON.parse(localStorage.getItem(key)||'null')
      if(Array.isArray(old?.path)&&old.path.length<=15&&Array.isArray(old.ends)){
        setData(old)
        if(old.seed!==undefined||old.path.length){void play(old);return}
      }
    }catch{setPersist(false)}
    setBusy(false)
  },[])
  useEffect(()=>{
    if(!passing||paused||busy||reading)return
    const timer=setTimeout(()=>{setAge(a=>a+1)},1250/speed)
    return ()=>clearTimeout(timer)
  },[passing,paused,busy,speed,age,reading])
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d')
    if(!ctx)return
    const paint=()=>scene(ctx,season,performance.now()/1000,game?age:20)
    paint()
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const timer=setInterval(()=>{if(!document.hidden)paint()},100)
    return ()=>clearInterval(timer)
  },[season,age,game])
  function open(action:string){setReading(true);setMode(action);setView(undefined);modal.current?.showModal()}
  function restart(){
    modal.current?.close();pause(false)
    void play({...data,seed:crypto.getRandomValues(new Int32Array(1))[0],path:[]},0)
  }
  return <>
    <header><strong><svg width="27" height="28" viewBox="0 0 9 9"><path fill="#367554" d="M4 9V6H2V5H1V4H0V2H3V3H4V4H5V2H6V1H9V4H8V5H6V6H5V9Z"/><path fill="#9dc74f" d="M1 3H3V4H4V5H2V4H1ZM6 3H7V2H8V4H6Z"/></svg>나의 다음 계절 </strong><nav>
      <button disabled={passing&&!!game?.ending} id="book" onClick={()=>open('book')}>삶의 앨범</button>
      {game&&<button id="reset" disabled={busy} onClick={()=>open('reset')}>새 삶</button>}
    </nav></header>
    <main>
      <figure className={!game?'cover':''}><canvas ref={canvas} width="360" height="91" aria-label="계절이 바뀌는 호숫가"/>
        {game&&<figcaption>{age}세 · {['봄','여름','가을','겨울'][season]}</figcaption>}</figure>
      <div id="line"><div style={{width:age/80*100+'%'}}/></div>
      <article aria-live="polite">
        {error&&<p role="alert">불러오지 못했어요. <button onClick={()=>game?play(data):data.path.length||data.seed!==undefined?play(data):restart()}>다시 시도</button> <button onClick={()=>open('reset')}>새 삶</button></p>}
        {!game&&!error&&<div className="intro"><small>호숫가 인생극장</small><h1>이번엔 어떤 삶을 살게 될까?</h1>
          <p>이름도, 태어날 마을도 아직 몰라요.<br/>다섯 살의 작은 선택이 어른이 된 내게 돌아옵니다.</p>
          <button className="primary" disabled={busy} onClick={restart}>{busy?'첫 장을 여는 중…':'나의 첫 계절 열기  →'}</button>
          <p className="hint">0세부터 80세까지 · 15번의 선택 · 7가지 엔딩</p></div>}
        {game&&<>
          {origin&&<div className="identity"><div><strong>{origin.name}</strong> · {origin.town}<br/><small>{origin.home}</small></div>
          {age<80&&<nav><button onClick={()=>pause(!paused)}>{paused?'재생':'일시정지'}</button><button onClick={()=>setSpeed(speed===4?1:speed*2)}>{speed}×</button></nav>}</div>}
          <section>{game.stats.map((v,i)=><div key={i}>
            <div className="row">{names[i]}<b>{v}</b></div>
            <i><b style={{width:v+'%',background:colors[i]}}/></i>
          </div>)}</section>
          {passing&&origin&&<div className="story"><small>{age===0?origin.season+'에 태어난 아이':age+'세의 기억'}</small>
          <h1>{age===0?origin.name+((origin.name.charCodeAt(origin.name.length-1)-44032)%28?'아':'야')+', 반가워.':age%5===0?'나의 선택 · '+game.log[n-1]:moments[n]?.[age%5]||glimpses[(age+Math.abs(data.seed||0))%glimpses.length]}</h1>
          <p>{age===0?origin.town+', '+origin.home+'에서 나의 이야기가 시작된다.':target===80?'여든의 나에게 편지가 도착했다.':target+'세에 다음 선택이 기다려요.'}</p>
          <button onClick={()=>setAge(target)}>{target===80?'결말 보기':'다음 선택으로'} →</button></div>}
          {!passing&&game.event&&<>
            <small>선택 {n+1} / {origin?15:12}</small><h1>{game.event.title}</h1><p>{game.event.story}</p>
             <div className="choices">{game.event.options.map(({label,changes},id)=>{
              const poor=game.stats[0]+changes[0]<0
              return <button key={id} disabled={busy||poor} onClick={()=>play({...data,path:[...data.path,id]},age)}>
                {label}{poor?' · 자금 부족':''}
                <span className="effects">{changes.map((v,i)=>{
                  const diff=Math.max(0,Math.min(100,game.stats[i]+v))-game.stats[i]
                  return diff!==0&&<span key={i} className={diff<0?'minus':''}>{names[i]} {diff>0?'+':''}{diff}</span>
                })}</span>
              </button>
            })}</div>
          </>}
          {!passing&&game.ending&&<>
            <small>나의 엔딩 · {data.ends.length} / 7 수집</small><h1>{game.ending}</h1>
            <p>{origin?origin.town+'에서 태어난 '+origin.name+'. ':''}스무 살, 나는 ‘{game.log[origin?3:0]}’를 택했다. 그리고 여든이 된 오늘, {messages[game.ending]}</p>
            <button className="primary" disabled={busy} onClick={restart}>다른 인생 살아보기</button> <button onClick={()=>open('book')}>앨범 열기</button>
          </>}
        </>}
      </article>
    </main>
    <footer>{persist?'이 브라우저에 자동 저장':'현재 창에서만 진행'} · 가상의 마을에서 펼쳐지는 이야기</footer>
    <dialog ref={modal} onClose={()=>setReading(false)}><strong>{mode==='book'?'삶의 앨범':'새 삶을 시작할까요?'}</strong>
      {mode==='book'?<>
        <p>수집한 엔딩 {data.ends.length}/7 · {data.ends.join(' · ')}</p>
        <nav className="albums"><button onClick={()=>setView(undefined)}>지금의 나</button>{data.album?.map(a=><button key={a.seed} onClick={()=>setView(a)}>{a.origin.name} · {a.ending}</button>)}</nav>
        {view&&<p>{view.origin.town}에서 태어난 {view.origin.name}<br/>{messages[view.ending]}<br/>{view.stats.map((v,i)=>names[i]+' '+v).join(' · ')}</p>}
        <ol>{(view?.log||game?.log||[]).map((s,i)=><li key={i}><small>{(origin||view?5:20)+i*5}세</small> {s}</li>)}</ol>
        {!view&&!n&&<p>첫 선택을 하면 여기에 기록돼요.</p>}
      </>:<p>진행 중인 이야기는 사라져요. 완성한 삶은 최근 10개까지 앨범에 남아요.</p>}
      <div className="row"><button onClick={()=>modal.current?.close()}>닫기</button>{mode==='reset'&&<button className="primary" onClick={restart}>새 인생 시작</button>}</div>
    </dialog>
  </>
}