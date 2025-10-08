
//read params from the URL
const params = new URLSearchParams(window.location.search);
const name = params.get("name") || "Friend";

let candleCount = 3;

//show the birthday message
const birthdayText = document.getElementById("birthdayText");

birthdayText.innerHTML = `

    <div id="mainTitle"> Happy Birthday, ${name} </div>
    <div id="subTitle"> Make a wish and blow the candles! </div>

`;

//get the cake container
const cake = document.getElementById("cake");

const CAKE_VISUAL_WIDTH = 45;

//function to create the candles
function createCandles(count){

    cake.innerHTML ="";
    const CANDLE_VISUAL_WIDTH = 34;
    const availableWidth = CAKE_VISUAL_WIDTH;
    const candlesPerRow = 3;
    const rowCount = Math.ceil(count/candlesPerRow);
    const shiftAmount = 1;

    for(let i=0; i<count; i++){
        const candle = document.createElement("div");
        candle.classList.add("candle");

        /** candle math */
        const row = Math.floor(i/candlesPerRow);
        const col = i % candlesPerRow;
        const totalCandlesInRow = Math.min(candlesPerRow, count-row *candlesPerRow);
        const rowSpacing = availableWidth / (totalCandlesInRow-1);

        const leftBase = rowSpacing * (col+1) - CANDLE_VISUAL_WIDTH/2 +20;
        const rowShift = row % 2 === 0 ? 0:shiftAmount;
        candle.style.position = "absolute";
        candle.style.top = `${2+row*3}px`;
        candle.style.left = `${i * 60 + 180}px`;

        cake.appendChild(candle);
        
    }

}

createCandles(candleCount);

//microphone blow detection :p

async function startMicDetection() {

    try{
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });
        const audioContext = new(window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;

        //connect source to analyser
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        let blown = false;

        function detectBlow(){
            analyser.getByteFrequencyData(dataArray);
            const midPoint = dataArray.length /2;
            let highFrequency = 0;
            let lowFrequency = 0;
        for (let i=0; i< dataArray.length; i++){
            if(i<midPoint){
                highFrequency += dataArray[i];
            } else{
                lowFrequency += dataArray[i];
            }

        }
        const highAvg = highFrequency / (dataArray.length/2);
        const lowAvg = lowFrequency / (dataArray.length/2);

        const ratio = highAvg/(lowAvg+1);
        
        const RATIO_THRESHOLD = 40;

        if(ratio > RATIO_THRESHOLD && !blown){
            blown = true;
            blowOutCandles();
        }

        requestAnimationFrame(detectBlow);
    }
    detectBlow();
   }catch(err){
    console.error("Microphone access error:", err);
   }
    
}

function blowOutCandles(){
    const candles = document.querySelectorAll(".candle");

    candles.forEach((candle) => {

        const delay = Math.random() * 1200; // delay to be more realistic

        setTimeout(() => {
            candle.classList.add("blown-candles");
        }, delay);

        });
    setTimeout(() => {
        const subTitle = document.getElementById("subTitle");
        subTitle.textContent= `Yayy! Wishing you the happiest birthday <333`
    }, 1200);

}

startMicDetection();

