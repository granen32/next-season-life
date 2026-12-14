'use client'
import {useEffect,useRef,useState} from 'react'
import {scene} from './scene'

type Option={label:string, changes:number[]}
type Game={stats:number[],log:string[],event:{title:string,story:string,options:Option[]}|null,ending:string|null}
type Save={path:number[],ends:string[]}
const names=['자금','건강','관계','경험']
const colors=['#df9934','#df7564','#8e79be','#479582']
const messages:Record<string,string>={'네 계절이 고른 삶':'사람과 일, 내 몸을 두루 돌본 날들이 잔잔한 호수에 비친다.','마을의 선생님':'내가 배운 걸 나누러 가는 길에 반가운 얼굴들이 기다린다.','시간을 산 사람':'모아 둔 돈과 건강한 두 다리로 내일의 여행을 계획한다.','든든한 살림꾼':'오래 쌓아 온 여유 덕분에 다음 꿈을 고를 수 있다.','호숫길 산책자':'두 발로 호수 한 바퀴를 거뜬히 걷는다.','모두의 이웃':'생일상을 둘러싼 의자가 모자란다.','평생의 탐험가':'새 공책 첫 장에 다음에 배울 것을 적는다.'}
const key='season-v2'
export default function Page(){
  const canvas=useRef<HTMLCanvasElement>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const [mode,setMode]=useState('book')
  const [game,setGame]=useState<Game>()
  const [busy,setBusy]=useState(true)
  const [error,setError]=useState(false)
  const [persist,setPersist]=useState(true)
  const [data,setData]=useState<Save>({path:[],ends:[]})
  const n=data.path.length
  async function play(next:Save){
    setBusy(true);setError(false)
    try{
      const res=await fetch('/api/life',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(next.path),signal:AbortSignal.timeout(20000)})
      if(!res.ok)throw Error()
      const result:Game=await res.json()
      const ends=result.ending?[...new Set([...next.ends,result.ending])]:next.ends
      const updated={path:next.path,ends}
      setGame(result);setData(updated)
      try{localStorage.setItem(key,JSON.stringify(updated))}catch{setPersist(false)}
    }catch{setError(true)}finally{setBusy(false)}
  }
  useEffect(()=>{
    let initial:Save={path:[],ends:[]}
    try{
      const old=JSON.parse(localStorage.getItem(key)||'null')
      if(Array.isArray(old?.path)&&old.path.length<=12&&Array.isArray(old.ends))initial=old
    }catch{setPersist(false)}
    setData(initial);void play(initial)
  },[])
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d')
    if(!ctx)return
    scene(ctx,n,0)
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const timer=setInterval(()=>{if(!document.hidden)scene(ctx,n,performance.now()/1000)},100)
    return ()=>clearInterval(timer)
  },[n])
  function open(action:string){setMode(action);modal.current?.showModal()}
  function restart(){modal.current?.close();void play({...data,path:[]})}
  return <>
    <header><strong><svg width="27" height="28" viewBox="0 0 9 9"><path fill="#367554" d="M4 9V6H2V5H1V4H0V2H3V3H4V4H5V2H6V1H9V4H8V5H6V6H5V9Z"/><path fill="#9dc74f" d="M1 3H3V4H4V5H2V4H1ZM6 3H7V2H8V4H6Z"/></svg>나의 다음 계절 </strong><nav>
      <button id="book" onClick={()=>open('book')}>인생 기록</button>
      <button id="reset" disabled={busy} onClick={()=>open('reset')}>처음부터</button>
    </nav></header>
    <main>
      <figure><canvas ref={canvas} width="360" height="91" aria-label="계절이 바뀌는 호숫가"/>
        <figcaption>{20+n*5}세 · {'봄여름가을겨울'[n%4]}</figcaption></figure>
      <div id="line"><div style={{width:n/12*100+'%'}}/></div>
      <article aria-live="polite">
        {error&&<p role="alert">연결이 끊겼어요. <button onClick={()=>play(data)}>기록 다시 불러오기</button></p>}
        {!game&&busy&&'계절을 불러오는 중…'}
        {game&&<>
          <section>{game.stats.map((v,i)=><div key={i}>
            <div className="row">{names[i]}<b>{v}</b></div>
            <i><b style={{width:v+'%',background:colors[i]}}/></i>
          </div>)}</section>
          {game.event&&<>
            <small>선택 {n+1} / 12</small><h1>{game.event.title}</h1><p>{game.event.story}</p>
            <div className="choices">{game.event.options.map(({label,changes},id)=>{
              const poor=game.stats[0]+changes[0]<0
              return <button key={id} disabled={busy||poor} onClick={()=>play({...data,path:[...data.path,id]})}>
                {label}{poor?' · 자금 부족':''}
                <span className="effects">{changes.map((v,i)=>{
                  const diff=Math.max(0,Math.min(100,game.stats[i]+v))-game.stats[i]
                  return diff!==0&&<span key={i} className={diff<0?'minus':''}>{names[i]} {diff>0?'+':''}{diff}</span>
                })}</span>
              </button>
            })}</div>
          </>}
          {game.ending&&<>
            <small>나의 엔딩 · {data.ends.length} / 7 수집</small><h1>{game.ending}</h1>
            <p>스무 살, 나는 ‘{game.log[0]}’를 택했다. 예순에는 ‘{game.log[8]}’를 골랐다. 그리고 여든이 된 오늘, {messages[game.ending]}</p>
            <button className="primary" disabled={busy} onClick={restart}>다른 인생 살아보기</button>
          </>}
        </>}
      </article>
    </main>
    <footer>{persist?'이 브라우저에 자동 저장':'현재 창에서만 진행'} · 한 번의 선택으로 5년이 흘러요</footer>
    <dialog ref={modal}><strong>{mode==='book'?'인생 기록':'처음부터 시작할까요?'}</strong>
      {mode==='book'?<p>{game?.log.map((s,i)=><span key={i}>{20+i*5}세 · {s}<br/></span>)}{!n&&'첫 선택을 하면 여기에 기록돼요.'}<br/>수집한 엔딩 {data.ends.length}/7<br/>{data.ends.join(' · ')}</p>:<p>현재 기록은 지워지고 수집한 엔딩은 남아요.</p>}
      <div className="row"><button onClick={()=>modal.current?.close()}>닫기</button>{mode==='reset'&&<button className="primary" onClick={restart}>새 인생 시작</button>}</div>
    </dialog>
  </>
}