// ===================== Excuse Database =====================
const excuses = {
  office: {
    label: "🏢 Office Late",
    lines: [
      "Sir, auto wala bilkul galat raaste le gaya, GPS bhi confuse ho gaya tha.",
      "Building ki lift 20 minute atki rahi, main andar tha, network bhi nahi tha.",
      "Ghar ke neeche wali gully mein paani bhar gaya tha, naav dhoondhne gaya tha.",
      "Maine alarm 6 baar set kiya, lekin sapne mein bhi alarm band kar diya.",
      "Pados wale uncle ne 'ek minute baat karo' kaha — woh ek minute 40 ho gaya.",
      "Scooty ka petrol khatam ho gaya bilkul society ke gate pe.",
      "Bus itni bhari thi ki main andar gaya hi nahi, do bus chhootni padi.",
      "Maa ne kaha pehle nashta karo, fir office jaana, na karta toh aur lecture milta."
    ]
  },
  call: {
    label: "📞 Call Miss",
    lines: [
      "Phone silent pe tha aur main dusre room mein tha, suna hi nahi.",
      "Battery 1% pe thi aur charger dhoondhne mein hi phone band ho gaya.",
      "Network itna weak tha ki call hi connect nahi ho rahi thi, baad mein dekha 3 missed calls.",
      "Main bathroom mein tha, phone bahar reh gaya tha, sahi waqt pe.",
      "Bus/metro mein tha, signal ek dum gayab ho gaya tunnel mein.",
      "Phone ka silent mode galti se 'do not disturb' pe set ho gaya tha pure din ke liye.",
      "Maine socha baad mein call karunga, fir bhool gaya — sorry yaar, sach mein."
    ]
  },
  reply: {
    label: "💬 Reply Pending",
    lines: [
      "Message dikha hi nahi, WhatsApp ka notification kaam nahi kar raha tha.",
      "Type kar rakha tha reply, send karna bhool gaya, phone band ho gaya.",
      "Itna busy tha ki phone uthane ka time hi nahi mila, ek dum back-to-back kaam tha.",
      "Internet itna slow tha ki message load hi nahi hua, abhi aaya dekh.",
      "Maine reply kiya tha, shayad galat group/chat mein bhej diya.",
      "Phone kahin rakh ke bhool gaya, abhi mila hai 6 ghante baad.",
      "Soch raha tha ek perfect reply banau, fir der ho gayi."
    ]
  },
  gym: {
    label: "🏋️ Gym Bunk",
    lines: [
      "Kal raat itna heavy khana kha liya, body ne aaj 'rest day' declare kar diya.",
      "Gym bag ghar pe hi reh gaya, shoes ke bina kaise jaata.",
      "Mausam itna achha tha ki bistar se uthne ka mann hi nahi kiya.",
      "Naya workout plan banane mein hi pura din nikal gaya.",
      "Pair mein halka sa dard tha, doctor — i mean Google — ne rest bola.",
      "Gym ka membership card nahi mila, security ne andar nahi jaane diya (allegedly).",
      "Aaj 'mental health day' tha, gym kal se pakka."
    ]
  },
  homework: {
    label: "📚 Homework Nahi Hua",
    lines: [
      "Notebook ghar pe bhool gaya, par homework dimaag mein complete hai.",
      "Internet down tha, online wala assignment ho hi nahi saka.",
      "Bhai/behen ne notebook utha li thi drawing banane ke liye.",
      "Power cut ho gaya tha raat ko, candle ki roshni mein aankhein dukhne lagi.",
      "Maine kiya tha, par file corrupt ho gayi, laptop crash kar gaya.",
      "Padhte padhte itni neend aa gayi ki subah uthne mein hi der ho gayi.",
      "Teacher, mujhe laga kal submission date hai, aaj bhi kal jaisa lag raha tha."
    ]
  },
  party: {
    label: "🎉 Party Skip",
    lines: [
      "Ghar pe achanak guests aa gaye, unhe chhod ke nahi aa sakta tha.",
      "Tabiyat thodi theek nahi thi, par teri party miss karne ka dukh zyada hai.",
      "Office ka kaam itna pending tha, boss ne weekend bhi maang li.",
      "Mom ne kaha ghar ka koi function hai, attendance compulsory hai.",
      "Vehicle ka tyre punchar ho gaya bilkul nikalte waqt.",
      "Socha tha jaldi nikal jaunga, fir Sunday ki neend jeet gayi.",
      "Budget thoda tight tha is mahine, par dil se party mein tha, promise."
    ]
  }
};

// ===================== State =====================
let currentCategory = null;
let currentExcuseText = "";

const catGrid = document.getElementById('catGrid');
const cardCat = document.getElementById('cardCat');
const cardStamp = document.getElementById('cardStamp');
const excuseText = document.getElementById('excuseText');
const meterFill = document.getElementById('meterFill');
const meterValue = document.getElementById('meterValue');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const copyNote = document.getElementById('copyNote');

// ===================== Category Selection =====================
catGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.cat-btn');
  if (!btn) return;

  catGrid.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  currentCategory = btn.dataset.cat;
  cardCat.textContent = excuses[currentCategory].label;
  generateExcuse();
  document.getElementById('generator').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ===================== Generate Excuse =====================
function generateExcuse() {
  if (!currentCategory) {
    excuseText.textContent = "Pehle category chuno upar se ☝️, fir bahana milega!";
    return;
  }
  const lines = excuses[currentCategory].lines;
  const pick = lines[Math.floor(Math.random() * lines.length)];
  currentExcuseText = pick;
  excuseText.textContent = pick;

  // Random credibility score, weighted to feel "almost believable" most times
  const score = Math.floor(Math.random() * 71) + 15; // 15–85%
  meterFill.style.width = score + '%';
  meterValue.textContent = score + '%';

  if (score >= 60) {
    cardStamp.textContent = "FILMY BUT VALID";
    cardStamp.classList.add('verified');
  } else {
    cardStamp.textContent = "UNVERIFIED";
    cardStamp.classList.remove('verified');
  }

  copyNote.textContent = '';
  launchConfetti();
}

generateBtn.addEventListener('click', generateExcuse);

// ===================== Copy to Clipboard =====================
copyBtn.addEventListener('click', async () => {
  if (!currentExcuseText) {
    copyNote.textContent = 'Pehle ek bahana generate karo na!';
    return;
  }
  try {
    await navigator.clipboard.writeText(currentExcuseText);
    copyNote.textContent = '✅ Copy ho gaya — ab jaake bolo confidently!';
  } catch (err) {
    copyNote.textContent = 'Copy nahi hua, manually select kar lo.';
  }
});

// ===================== Confetti Burst =====================
const confettiLayer = document.getElementById('confettiLayer');
const confettiColors = ['#FF3D7F', '#FFC93C', '#1FB6A8', '#7B5CF0', '#2FAE5C'];

function launchConfetti() {
  const count = 18;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
    piece.style.animationDuration = (1.6 + Math.random() * 1.2) + 's';
    piece.style.width = (6 + Math.random() * 6) + 'px';
    piece.style.height = (10 + Math.random() * 8) + 'px';
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 3000);
  }
}

// ===================== Footer Year =====================
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
