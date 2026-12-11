const questions = [
    {
        q: "Where is it safe to change a tire?",
        a: [
            "On a steep slope",
            "On firm, level ground away from traffic",
            "In a traffic lane"
        ],
        correct: 1
    },
    {
        q: "When do you first loosen lug nuts?",
        a: [
            "Before lifting the vehicle",
            "After removing the wheel",
            "After driving"
        ],
        correct: 0
    },
    {
        q: "Where should the jack go?",
        a: [
            "Under any metal part",
            "Under the bumper",
            "At the manufacturer's designated point"
        ],
        correct: 2
    },
    {
        q: "How do you tighten lug nuts?",
        a: [
            "As hard as possible",
            "Use the manual's pattern and torque specification",
            "Only by hand"
        ],
        correct: 1
    },
    {
        q: "What if changing the tire is unsafe?",
        a: [
            "Call roadside assistance",
            "Keep working",
            "Ask passengers to hold the car"
        ],
        correct: 0
    },
    {
        q: "Where can you find the recommended tire pressure?",
        a: [
            "On the steering wheel",
            "On the driver's door sticker",
            "On the windshield"
        ],
        correct: 1
    },
    {
        q: "When should you check your tire pressure?",
        a: [
            "When the tires are cold",
            "Immediately after a long drive",
            "Only when a tire goes flat"
        ],
        correct: 0
    },
    {
        q: "Why should you use wheel chocks?",
        a: [
            "To increase tire pressure",
            "To prevent the vehicle from rolling",
            "To loosen the lug nuts"
        ],
        correct: 1
    },
    {
        q: "What should you check before driving on a temporary spare tire?",
        a: [
            "The radio volume",
            "The fuel level only",
            "The recommended speed and distance limits"
        ],
        correct: 2
    }
];
const quiz=document.querySelector('#quiz');const score=document.querySelector('#score');
questions.forEach((item,i)=>{const field=document.createElement('fieldset');field.className='quiz-question';const legend=document.createElement('legend');legend.className='fs-6 fw-bold';legend.textContent=`${i+1}. ${item.q}`;field.append(legend);item.a.forEach((answer,j)=>{const label=document.createElement('label');const input=document.createElement('input');input.type='radio';input.name='q'+i;input.value=j;input.className='form-check-input me-2';input.required=true;label.append(input,answer);field.append(label)});const feedback=document.createElement('p');feedback.className='feedback small mb-0';field.append(feedback);document.querySelector('#questions').append(field)});
quiz.addEventListener('submit',e=>{e.preventDefault();let total=0;questions.forEach((q,i)=>{const chosen=quiz.querySelector(`input[name=q${i}]:checked`);const ok=chosen&&Number(chosen.value)===q.correct;if(ok)total++;const f=quiz.querySelectorAll('.feedback')[i];f.textContent=ok?'Correct!':'Correct answer: '+q.a[q.correct];f.className='feedback small mb-0 '+(ok?'text-success':'text-danger')});score.textContent=`You scored ${total} out of ${questions.length}.`});quiz.addEventListener('reset',()=>{score.textContent='';quiz.querySelectorAll('.feedback').forEach(f=>f.textContent='')});
const gear=[...document.querySelectorAll('.gear')];gear.forEach(x=>x.addEventListener('change',()=>document.querySelector('#gear-count').textContent=`${gear.filter(x=>x.checked).length} of ${gear.length} ready`));
const status=document.querySelector('#status');if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>status.textContent='Offline content ready after this first visit.').catch(()=>status.textContent='Offline setup unavailable. Open using HTTPS or localhost.')}else{status.textContent='Offline setup requires HTTPS or localhost.'}
let installEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});document.querySelector('#install').addEventListener('click',async()=>{if(installEvent){await installEvent.prompt();installEvent=null}else{status.textContent='Use your browser menu to install or add TireReady to your home screen, if supported.'}});window.addEventListener('appinstalled',()=>status.textContent='TireReady installed.');
