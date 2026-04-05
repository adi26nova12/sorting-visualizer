const barsContainer = document.getElementById("bars");
const algorithmSelect = document.getElementById("algorithm");
const sizeInput = document.getElementById("size");
const speedInput = document.getElementById("speed");
const sizeValue = document.getElementById("sizeValue");
const speedValue = document.getElementById("speedValue");
const generateBtn = document.getElementById("generate");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const statusText = document.getElementById("statusText");
const metricsText = document.getElementById("metrics");

let values = [];
let bars = [];
let running = false;
let shouldStop = false;
let comparisons = 0;
let writes = 0;

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function updateMetrics() {
    metricsText.textContent = `Comparisons: ${comparisons} | Swaps/Writes: ${writes}`;
}

function delay() {
    return new Promise((resolve) => setTimeout(resolve, Number(speedInput.value)));
}

function clearClasses() {
    for (const bar of bars) {
        bar.classList.remove("compare", "current", "sorted");
    }
}

function createArray(size = Number(sizeInput.value)) {
    values = [];
    for (let i = 0; i < size; i++) {
        values.push(randomInt(8, 100));
    }
    renderBars();
    comparisons = 0;
    writes = 0;
    updateMetrics();
    statusText.textContent = "Ready";
}

function renderBars() {
    barsContainer.innerHTML = "";
    bars = [];
    for (let i = 0; i < values.length; i++) {
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = `${values[i]}%`;
        barsContainer.appendChild(bar);
        bars.push(bar);
    }
}

function setBarHeight(index, value) {
    values[index] = value;
    bars[index].style.height = `${value}%`;
}

function markSorted(indices) {
    for (const i of indices) {
        if (bars[i]) {
            bars[i].classList.remove("compare", "current");
            bars[i].classList.add("sorted");
        }
    }
}

async function compare(i, j) {
    if (shouldStop) return false;
    clearClasses();
    bars[i].classList.add("compare");
    bars[j].classList.add("compare");
    comparisons += 1;
    updateMetrics();
    await delay();
    return values[i] > values[j];
}

async function swap(i, j) {
    if (shouldStop) return;
    clearClasses();
    bars[i].classList.add("current");
    bars[j].classList.add("current");
    const temp = values[i];
    setBarHeight(i, values[j]);
    setBarHeight(j, temp);
    writes += 1;
    updateMetrics();
    await delay();
}

async function bubbleSort() {
    const n = values.length;
    for (let i = 0; i < n - 1 && !shouldStop; i++) {
        let swapped = false;
        for (let j = 0; j < n - i - 1 && !shouldStop; j++) {
            const needSwap = await compare(j, j + 1);
            if (needSwap) {
                await swap(j, j + 1);
                swapped = true;
            }
        }
        markSorted([n - i - 1]);
        if (!swapped) break;
    }
    if (!shouldStop) {
        markSorted([...values.keys()]);
    }
}

async function selectionSort() {
    const n = values.length;
    for (let i = 0; i < n && !shouldStop; i++) {
        let minIdx = i;
        bars[minIdx].classList.add("current");
        for (let j = i + 1; j < n && !shouldStop; j++) {
            clearClasses();
            bars[minIdx].classList.add("current");
            bars[j].classList.add("compare");
            comparisons += 1;
            updateMetrics();
            await delay();
            if (values[j] < values[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx !== i) {
            await swap(i, minIdx);
        }
        markSorted([i]);
    }
    if (!shouldStop) {
        markSorted([...values.keys()]);
    }
}

async function insertionSort() {
    const n = values.length;
    markSorted([0]);
    for (let i = 1; i < n && !shouldStop; i++) {
        const key = values[i];
        let j = i - 1;

        clearClasses();
        bars[i].classList.add("current");
        await delay();

        while (j >= 0 && !shouldStop) {
            clearClasses();
            bars[j].classList.add("compare");
            bars[j + 1].classList.add("current");
            comparisons += 1;
            updateMetrics();
            await delay();

            if (values[j] > key) {
                setBarHeight(j + 1, values[j]);
                writes += 1;
                updateMetrics();
                await delay();
                j -= 1;
            } else {
                break;
            }
        }
        setBarHeight(j + 1, key);
        writes += 1;
        updateMetrics();
        markSorted(Array.from({ length: i + 1 }, (_, idx) => idx));
        await delay();
    }
    if (!shouldStop) {
        markSorted([...values.keys()]);
    }
}

async function mergeSort() {
    async function merge(left, mid, right) {
        const leftArr = values.slice(left, mid + 1);
        const rightArr = values.slice(mid + 1, right + 1);

        let i = 0;
        let j = 0;
        let k = left;

        while (i < leftArr.length && j < rightArr.length && !shouldStop) {
            clearClasses();
            bars[k].classList.add("current");
            comparisons += 1;
            updateMetrics();
            await delay();

            if (leftArr[i] <= rightArr[j]) {
                setBarHeight(k, leftArr[i]);
                i += 1;
            } else {
                setBarHeight(k, rightArr[j]);
                j += 1;
            }
            writes += 1;
            updateMetrics();
            k += 1;
            await delay();
        }

        while (i < leftArr.length && !shouldStop) {
            clearClasses();
            bars[k].classList.add("current");
            setBarHeight(k, leftArr[i]);
            i += 1;
            k += 1;
            writes += 1;
            updateMetrics();
            await delay();
        }

        while (j < rightArr.length && !shouldStop) {
            clearClasses();
            bars[k].classList.add("current");
            setBarHeight(k, rightArr[j]);
            j += 1;
            k += 1;
            writes += 1;
            updateMetrics();
            await delay();
        }
    }

    async function sort(left, right) {
        if (left >= right || shouldStop) return;
        const mid = Math.floor((left + right) / 2);
        await sort(left, mid);
        await sort(mid + 1, right);
        await merge(left, mid, right);
    }

    await sort(0, values.length - 1);
    if (!shouldStop) {
        clearClasses();
        markSorted([...values.keys()]);
    }
}

async function quickSort() {
    async function partition(low, high) {
        const pivot = values[high];
        let i = low - 1;

        clearClasses();
        bars[high].classList.add("current");
        await delay();

        for (let j = low; j < high && !shouldStop; j++) {
            clearClasses();
            bars[j].classList.add("compare");
            bars[high].classList.add("current");
            comparisons += 1;
            updateMetrics();
            await delay();

            if (values[j] < pivot) {
                i += 1;
                await swap(i, j);
            }
        }
        await swap(i + 1, high);
        markSorted([i + 1]);
        return i + 1;
    }

    async function sort(low, high) {
        if (low < high && !shouldStop) {
            const pi = await partition(low, high);
            await sort(low, pi - 1);
            await sort(pi + 1, high);
        } else if (low === high && !shouldStop) {
            markSorted([low]);
        }
    }

    await sort(0, values.length - 1);
    if (!shouldStop) {
        clearClasses();
        markSorted([...values.keys()]);
    }
}

function setControlsEnabled(enabled) {
    algorithmSelect.disabled = !enabled;
    sizeInput.disabled = !enabled;
    generateBtn.disabled = !enabled;
    startBtn.disabled = !enabled;
    stopBtn.disabled = enabled;
}

async function runSort() {
    if (running) return;
    running = true;
    shouldStop = false;
    comparisons = 0;
    writes = 0;
    updateMetrics();
    setControlsEnabled(false);

    const selected = algorithmSelect.value;
    statusText.textContent = `Sorting with ${algorithmSelect.options[algorithmSelect.selectedIndex].text}...`;

    try {
        if (selected === "bubble") await bubbleSort();
        if (selected === "selection") await selectionSort();
        if (selected === "insertion") await insertionSort();
        if (selected === "merge") await mergeSort();
        if (selected === "quick") await quickSort();

        if (shouldStop) {
            statusText.textContent = "Stopped";
        } else {
            statusText.textContent = "Completed";
        }
    } finally {
        clearClasses();
        if (!shouldStop) {
            markSorted([...values.keys()]);
        }
        running = false;
        setControlsEnabled(true);
    }
}

generateBtn.addEventListener("click", () => {
    if (!running) {
        createArray();
    }
});

startBtn.addEventListener("click", runSort);

stopBtn.addEventListener("click", () => {
    shouldStop = true;
    statusText.textContent = "Stopping...";
});

sizeInput.addEventListener("input", () => {
    sizeValue.textContent = sizeInput.value;
    if (!running) {
        createArray(Number(sizeInput.value));
    }
});

speedInput.addEventListener("input", () => {
    speedValue.textContent = speedInput.value;
});

createArray();
