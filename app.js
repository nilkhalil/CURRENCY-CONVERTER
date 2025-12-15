let fromCurrency = "RUB";
let toCurrency = "USD";

const leftInput = document.querySelector(".conteiner1 .input");
const rightInput = document.querySelector(".conteiner2 .input");

// Butonun aktiv olub olmamasını idarə edir
function setActive(buttons, currency) {
  buttons.forEach((btn) =>
    btn.classList.toggle("active", btn.textContent === currency)
  );
}

// Konvertasiya funksiyası
async function convert(sourceInput, targetInput, sourceCurrency, targetCurrency) {
  const amount = parseFloat(sourceInput.value);

  // Yanlış və ya boş dəyər olduqda nəticəni təmizləyir
  if (!amount || amount <= 0) {
    targetInput.value = "";
    return;
  }

  // Eyni valyuta seçilibsə dəyəri birbaşa göstərir
  if (sourceCurrency === targetCurrency) {
    targetInput.value = amount.toFixed(5);
    return;
  }

  try {
    // API-dən valyuta məzənnələrini çəkir
    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/bb41296e0d0fd9ccf20ab45e/latest/${sourceCurrency}`
    );
    const data = await response.json();

    // Əgər uğurludursa, hesablayıb nəticəni yazır
    if (data.result === "success" && data.conversion_rates[targetCurrency]) {
      const rate = data.conversion_rates[targetCurrency];
      const result = amount * rate;
      targetInput.value = result.toFixed(5);
    } else {
      targetInput.value = "";
    }
  } catch (error) {
    console.error("Error:", error);
    targetInput.value = "";
  }
}

// Valyuta seçim düymələrini qurmaq üçün ümumi funksiya
function setupButtons(selector, updateCurrency, onUpdate) {
  const buttons = document.querySelectorAll(selector);

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      updateCurrency(btn.textContent); // Valyutanı yeniləyir
      setActive(buttons, btn.textContent); // Aktiv düyməni dəyişir
      onUpdate(); // Inputdakı qiyməti yenidən hesablayır
    });
  });

  return buttons;
}

const leftButtons = setupButtons(
  ".blok1 button",
  (currency) => (fromCurrency = currency),
  () => {
    if (leftInput.value) {
      convert(leftInput, rightInput, fromCurrency, toCurrency);
    }
  }
);

const rightButtons = setupButtons(
  ".blok2 button",
  (currency) => (toCurrency = currency),
  () => {
    if (rightInput.value) {
      convert(rightInput, leftInput, toCurrency, fromCurrency);
    } else if (leftInput.value) {
      convert(leftInput, rightInput, fromCurrency, toCurrency);
    }
  }
);

// input yazılanda lazım olmayan 0-ları silir və 5 rəqəmə qədər məhdudlaşdırır
leftInput.addEventListener("input", (e) => {
  let value = e.target.value;

  // Başda artıq 0 varsa onları silir
  if (value[1] !== '.' && value.length > 1 && value[0] === '0') {
    value = value.replace(/^0+/, '');
    e.target.value = value;
  }

  //5 reqemle mehdudlasdirir
  const [integer, decimal] = value.split('.');
  if (decimal?.length > 5) {
    e.target.value = `${integer}.${decimal.slice(0, 5)}`;
  }

  convert(leftInput, rightInput, fromCurrency, toCurrency);
});

rightInput.addEventListener("input", (e) => {
  let value = e.target.value;

  if (value[1] !== '.' && value.length > 1 && value[0] === '0') {
    value = value.replace(/^0+/, '');
    e.target.value = value;
  }

  convert(rightInput, leftInput, toCurrency, fromCurrency);
});



//aktiv valyutaları işarələyir
setActive(leftButtons, fromCurrency);
setActive(rightButtons, toCurrency);