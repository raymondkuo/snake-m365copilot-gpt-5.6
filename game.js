"use strict";
(() => {
  const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score"), bestEl = document.getElementById("best");
  const levelEl = document.getElementById("level"), speedEl = document.getElementById("speed");
  const overlay = document.getElementById("overlay"), titleEl = document.getElementById("overlay-title"), messageEl = document.getElementById("overlay-message");
  const pauseBtn = document.getElementById("pause"), soundBtn = document.getElementById("sound");
  const SIZE=20, CELL=canvas.width/SIZE, START=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  const DIR={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  let snake, food, dir, queued, score, best=Number(localStorage.getItem("retroSnakeBest")||0), state="ready", timer, sound=true, audio;

  function reset(){snake=START.map(p=>({...p}));food={x:14,y:10};dir=DIR.right;queued=DIR.right;score=0;state="ready";clearTimeout(timer);update();draw();show("SNAKE","Press Start");}
  function show(title,msg){titleEl.textContent=title;messageEl.textContent=msg;overlay.classList.remove("hidden");}
  function hide(){overlay.classList.add("hidden");}
  function update(){scoreEl.textContent=String(score).padStart(3,"0");bestEl.textContent=String(best).padStart(3,"0");const level=Math.floor(score/5)+1;levelEl.textContent=`LEVEL ${level}`;speedEl.textContent=`SPEED ${Math.min(level,9)}`;pauseBtn.textContent=state==="paused"?"▶":"II";soundBtn.classList.toggle("active",!sound);soundBtn.textContent=sound?"♪":"×";}
  function tone(freq,duration=.06){if(!sound)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio ||= new AC();if(audio.state==="suspended")audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type="square";osc.frequency.value=freq;gain.gain.setValueAtTime(.045,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);}
  function randomFood(){const free=[];for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(!snake.some(p=>p.x===x&&p.y===y))free.push({x,y});food=free[Math.floor(Math.random()*free.length)]||null;}
  function start(){if(state==="over"||state==="won")reset();state="playing";hide();update();schedule();}
  function schedule(){clearTimeout(timer);if(state!=="playing")return;const delay=Math.max(60,155-Math.floor(score/5)*9);timer=setTimeout(tick,delay);}
  function tick(){dir=queued;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};const ate=food&&head.x===food.x&&head.y===food.y;const bodyToCheck=ate?snake:snake.slice(0,-1);const collision=head.x<0||head.x>=SIZE||head.y<0||head.y>=SIZE||bodyToCheck.some(p=>p.x===head.x&&p.y===head.y);if(collision){state="over";tone(110,.28);show("GAME OVER","Press Start to retry");update();return;}snake.unshift(head);if(ate){score++;tone(760);if(score>best){best=score;localStorage.setItem("retroSnakeBest",String(best));}randomFood();if(!food){state="won";show("YOU WIN","Perfect score");update();draw();return;}}else snake.pop();update();draw();schedule();}
  function turn(next){if(next.x+dir.x===0&&next.y+dir.y===0)return;queued=next;if(state==="ready")start();}
  function pause(){if(state==="playing"){state="paused";clearTimeout(timer);show("PAUSED","Press Space to resume");}else if(state==="paused"){state="playing";hide();schedule();}update();}
  function draw(){ctx.fillStyle="#aebb7d";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="rgba(70,85,55,.12)";ctx.lineWidth=1;for(let i=1;i<SIZE;i++){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(canvas.width,i*CELL);ctx.stroke();}if(food){ctx.fillStyle="#182314";ctx.beginPath();ctx.arc((food.x+.5)*CELL,(food.y+.5)*CELL,CELL*.31,0,Math.PI*2);ctx.fill();}snake.forEach((p,i)=>{ctx.fillStyle=i===0?"#152010":"#34432b";ctx.fillRect(p.x*CELL+2,p.y*CELL+2,CELL-4,CELL-4);if(i===0){ctx.fillStyle="#aebb7d";const ox=dir.y!==0?5:(dir.x>0?13:5), oy=dir.x!==0?5:(dir.y>0?13:5);ctx.fillRect(p.x*CELL+ox,p.y*CELL+oy,3,3);}});}
  document.querySelectorAll("[data-dir]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();turn(DIR[b.dataset.dir]);}));
  document.getElementById("start").addEventListener("click",start);document.getElementById("restart").addEventListener("click",()=>{reset();start();});pauseBtn.addEventListener("click",pause);soundBtn.addEventListener("click",()=>{sound=!sound;update();if(sound)tone(520);});overlay.addEventListener("click",()=>{if(state==="ready"||state==="over"||state==="won")start();});
  window.addEventListener("keydown",e=>{const map={ArrowUp:DIR.up,w:DIR.up,W:DIR.up,ArrowDown:DIR.down,s:DIR.down,S:DIR.down,ArrowLeft:DIR.left,a:DIR.left,A:DIR.left,ArrowRight:DIR.right,d:DIR.right,D:DIR.right};if(map[e.key]){e.preventDefault();turn(map[e.key]);}else if(e.key===" "){e.preventDefault();pause();}else if(e.key==="Enter"&&(state!=="playing")){e.preventDefault();state==="paused"?pause():start();}});
  bestEl.textContent=String(best).padStart(3,"0");reset();
})();
