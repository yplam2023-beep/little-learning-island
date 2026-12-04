export function createReader(host,onStatus=()=>{}){
  let synth,Utterance,active=null,status=''
  try {synth=host?.speechSynthesis;Utterance=host?.SpeechSynthesisUtterance} catch {}
  const supported=typeof synth?.speak==='function' && typeof synth?.cancel==='function' && typeof Utterance==='function'
  function update(message){status=message;onStatus(message)}
  function stop(){
    active=null
    if(supported){try{synth.cancel()}catch{}}
    update('')
  }
  function speak(text){
    if(!supported||!text)return
    stop()
    try{
      const line=new Utterance(text)
      line.lang='en-US'
      line.rate=0.85
      const voices=synth.getVoices?.() || []
      const english=voices.filter(v=>/^en(?:[-_]|$)/i.test(v.lang)&&v.localService!==false)
      const voice=english.find(v=>/^en[-_]us$/i.test(v.lang)) || english.find(v=>v.default) || english[0]
      if(voice){line.voice=voice;line.lang=voice.lang}
      else if(voices.length){update('请先在设备上添加英语语音。');return}
      active=line
      line.onend=()=>{if(active===line){active=null;update('')}}
      line.onerror=()=>{if(active===line){active=null;update('这次没读出来，可以再点一下。')}}
      update('正在朗读…')
      synth.speak(line)
    }catch{active=null;update('这次没读出来，可以再点一下。')}
  }
  return {supported,speak,stop,get status(){return status}}
}
