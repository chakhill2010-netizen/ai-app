// script.js
let model, maxPredictions;

const imageUpload = document.getElementById('imageUpload');
const preview = document.getElementById('preview');
const classifyBtn = document.getElementById('classifyBtn');
const result = document.getElementById('result');
const progressBar = document.querySelector('.progress');
const predictionBarsContainer = document.getElementById('prediction-bars');

async function loadModel() {
  const modelURL = "model/model.json";
  const metadataURL = "model/metadata.json";
  model = await tmImage.load(modelURL, metadataURL);
  maxPredictions = model.getTotalClasses();
  console.log("✅ Model Loaded Successfully");
}

window.onload = async () => {
  await loadModel();
};

imageUpload.addEventListener('change', () => {
  const file = imageUpload.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    preview.src = reader.result;
    preview.style.display = "block";
  };
  reader.readAsDataURL(file);
});

classifyBtn.addEventListener('click', async () => {
  if (!preview.src) {
    result.innerText = "Please upload an image first.";
    return;
  }

  // Reset UI
  result.innerText = "Analyzing...";
  progressBar.style.width = "0%";
  predictionBarsContainer.innerHTML = "";

  // Animate loading bar
  for (let i = 0; i <= 100; i += 25) {
    await new Promise(r => setTimeout(r, 150));
    progressBar.style.width = `${i}%`;
  }

  // Predict using model
  const predictions = await model.predict(preview);
  predictions.sort((a, b) => b.probability - a.probability);
  const best = predictions[0];
  result.innerHTML = `🪐 Identified: <b>${best.className}</b> (${(best.probability * 100).toFixed(1)}%)`;

  // Create prediction bars for all classes
  predictions.forEach(p => {
    const container = document.createElement('div');
    container.className = 'prediction-bar';

    const fill = document.createElement('div');
    fill.className = 'prediction-bar-fill';
    fill.style.width = `${(p.probability * 100).toFixed(1)}%`;

    const label = document.createElement('div');
    label.className = 'prediction-label';
    label.innerText = `${p.className}: ${(p.probability * 100).toFixed(1)}%`;

    container.appendChild(fill);
    container.appendChild(label);
    predictionBarsContainer.appendChild(container);
  });
});