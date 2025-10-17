// Sorting Visualizer JS

const board = document.getElementById("board");
const sizeInput = document.getElementById("size");
const sizeVal = document.getElementById("sizeVal");
const speedInput = document.getElementById("speed");
const speedVal = document.getElementById("speedVal");
const newArrayBtn = document.getElementById("newArray");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const algSelect = document.getElementById("algorithm");
const startIcon = startBtn.querySelector('.icon');
const startLabel = startBtn.querySelector('.label');
const stopIcon = stopBtn.querySelector('.icon');
const stopLabel = stopBtn.querySelector('.label');

let array = [];
let bars = [];
let running = false;
let stopRequested = false;

// Initialize
window.addEventListener("load", generateArray);
sizeInput.addEventListener("input", () => {
    sizeVal.textContent = sizeInput.value;
    generateArray();
});
speedInput.addEventListener("input", () => {
    speedVal.textContent = speedInput.value;
});
newArrayBtn.addEventListener("click", generateArray);
startBtn.addEventListener("click", startSort);
stopBtn.addEventListener("click", () => {
    stopRequested = true;
    setStopToStopping();
});

// stop button visual helpers
function setStopToStopping() {
    if (!stopIcon || !stopLabel) return;
    stopIcon.classList.remove('stop');
    stopIcon.classList.add('spinner');
    stopIcon.innerHTML = `
        <svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
            <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
        </svg>`;
    stopLabel.textContent = 'Stopping...';
    stopBtn.disabled = true;
}

function resetStopButton() {
    if (!stopIcon || !stopLabel) return;
    stopIcon.classList.remove('spinner');
    stopIcon.classList.add('stop');
    stopIcon.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="14" height="14" fill="currentColor" rx="2" />
        </svg>`;
    stopLabel.textContent = 'Stop';
    stopBtn.disabled = false;
}

// helper to switch icon to spinner + label
function setStartToRunning() {
    if (!startIcon || !startLabel) return;
    startIcon.classList.remove('play');
    startIcon.classList.add('spinner');
    // replace inner svg with a circular spinner svg for visual clarity
    startIcon.innerHTML = `
        <svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
            <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
        </svg>`;
    startLabel.textContent = 'Sorting...';
    startBtn.disabled = true; // Keep button disabled while running (UI also disabled by disableUI)
}

function resetStartButton() {
    if (!startIcon || !startLabel) return;
    startIcon.classList.remove('spinner');
    startIcon.classList.add('play');
    startIcon.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 3v18l15-9L5 3z" fill="currentColor" />
        </svg>`;
    startLabel.textContent = 'Start';
    startBtn.disabled = false;
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateArray() {
    if (running) return;
    stopRequested = false;
    array = [];
    board.innerHTML = "";
    const n = parseInt(sizeInput.value);
    for (let i = 0; i < n; i++) {
        array.push(getRandomInt(5, 100));
    }
    renderArray();
}

function renderArray() {
    board.innerHTML = "";
    bars = [];
    array.forEach((value, i) => {
        const bar = document.createElement("div");
        bar.className = "bar";
        // create value label element
        const label = document.createElement('span');
        label.className = 'value-label';
        label.textContent = value;
        bar.appendChild(label);
        board.appendChild(bar);
        bars.push(bar);
        // set initial height and label
        setBarValue(bar, value);
    });
}

// Helper to set bar height and update its numeric label
function setBarValue(bar, value) {
    if (!bar) return;
    bar.style.height = `${value}%`;
    const lbl = bar.querySelector('.value-label');
    if (lbl) lbl.textContent = value;
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function disableUI(val) {
    running = val;
    sizeInput.disabled = val;
    speedInput.disabled = val;
    newArrayBtn.disabled = val;
    algSelect.disabled = val;
    startBtn.disabled = val;
}

// ------------ Sorting ---------------

async function startSort() {
    if (running) return;
    stopRequested = false;
    disableUI(true);
    setStartToRunning();
    const algorithm = algSelect.value;
    const speed = parseInt(speedInput.value);

    switch (algorithm) {
        case "bubble":
            await bubbleSort(speed);
            break;
        case "selection":
            await selectionSort(speed);
            break;
        case "insertion":
            await insertionSort(speed);
            break;
        case "merge":
            await mergeSortWrapper(speed);
            break;
        case "quick":
            await quickSortWrapper(speed);
            break;
    }

    if (!stopRequested) markSorted();
    disableUI(false);
    // restore start button visuals
    resetStartButton();
    // restore stop button visuals
    resetStopButton();
}

function markSorted() {
    bars.forEach((bar) => {
        bar.classList.remove("current", "comparing", "swapping");
        bar.classList.add("sorted");
    });
}

function clearState(...els) {
    els.forEach((e) =>
        e.classList.remove("current", "comparing", "swapping", "sorted", "pivot")
    );
}

// Bubble Sort
async function bubbleSort(speed) {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (stopRequested) return;
            bars[j].classList.add("current");
            bars[j + 1].classList.add("comparing");

            await sleep(210 - speed);
            if (array[j] > array[j + 1]) {
                bars[j].classList.add("swapping");
                bars[j + 1].classList.add("swapping");
                await sleep(210 - speed);

                [array[j], array[j + 1]] = [array[j + 1], array[j]];
                setBarValue(bars[j], array[j]);
                setBarValue(bars[j + 1], array[j + 1]);
            }

            clearState(bars[j], bars[j + 1]);
        }
        bars[n - i - 1].classList.add("sorted");
    }
}

// Selection Sort
async function selectionSort(speed) {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        bars[minIdx].classList.add("current");

        for (let j = i + 1; j < n; j++) {
            if (stopRequested) return;
            bars[j].classList.add("comparing");
            await sleep(220 - speed);

            if (array[j] < array[minIdx]) {
                clearState(bars[minIdx]);
                minIdx = j;
                bars[minIdx].classList.add("current");
            }
            bars[j].classList.remove("comparing");
        }

        if (minIdx !== i) {
            bars[i].classList.add("swapping");
            bars[minIdx].classList.add("swapping");
            await sleep(220 - speed);
            [array[i], array[minIdx]] = [array[minIdx], array[i]];
            setBarValue(bars[i], array[i]);
            setBarValue(bars[minIdx], array[minIdx]);
            clearState(bars[minIdx]);
        }

        bars[i].classList.remove("current");
        bars[i].classList.add("sorted");
    }
    bars[n - 1].classList.add("sorted");
}

// Insertion Sort
async function insertionSort(speed) {
    const n = array.length;
    for (let i = 1; i < n; i++) {
        if (stopRequested) return;
        let key = array[i];
        let j = i - 1;

        bars[i].classList.add("current");
        await sleep(200 - speed);

        while (j >= 0 && array[j] > key) {
            if (stopRequested) return;
            bars[j].classList.add("comparing");
            await sleep(200 - speed);
            array[j + 1] = array[j];
            setBarValue(bars[j + 1], array[j + 1]);
            bars[j].classList.remove("comparing");
            j--;
        }

        array[j + 1] = key;
        setBarValue(bars[j + 1], array[j + 1]);
        // remove current marker for this iteration
        bars[i].classList.remove("current");

        // mark the left portion (0..i) as sorted after this insertion
        for (let k = 0; k <= i; k++) {
            if (!bars[k]) continue;
            bars[k].classList.remove("current", "comparing", "swapping");
            bars[k].classList.add("sorted");
        }
    }
    markSorted();
}

// Merge Sort
async function mergeSortWrapper(speed) {
    await mergeSort(0, array.length - 1, speed);
}

async function mergeSort(l, r, speed) {
    if (stopRequested) return;
    if (l >= r) return;

    const m = Math.floor((l + r) / 2);
    await mergeSort(l, m, speed);
    await mergeSort(m + 1, r, speed);
    await merge(l, m, r, speed);
}

async function merge(l, m, r, speed) {
    const left = array.slice(l, m + 1);
    const right = array.slice(m + 1, r + 1);
    let i = 0,
        j = 0,
        k = l;

    while (i < left.length && j < right.length) {
        if (stopRequested) return;
        bars[k].classList.add("current");
        await sleep(220 - speed);

        if (left[i] <= right[j]) array[k] = left[i++];
        else array[k] = right[j++];

    setBarValue(bars[k], array[k]);
        bars[k].classList.remove("current");
        k++;
    }

    while (i < left.length) {
        if (stopRequested) return;
        array[k] = left[i++];
    setBarValue(bars[k], array[k]);
        k++;
    }

    while (j < right.length) {
        if (stopRequested) return;
        array[k] = right[j++];
    setBarValue(bars[k], array[k]);
        k++;
    }
    // mark the merged segment [l..r] as sorted
    for (let idx = l; idx <= r; idx++) {
        if (stopRequested) return;
        if (!bars[idx]) continue;
        bars[idx].classList.remove('current', 'comparing', 'swapping');
        bars[idx].classList.add('sorted');
    }
}

// Quick Sort
async function quickSortWrapper(speed) {
    await quickSort(0, array.length - 1, speed);
}

async function quickSort(low, high, speed) {
    if (stopRequested) return;
    if (low < high) {
        const p = await partition(low, high, speed);
        await quickSort(low, p - 1, speed);
        await quickSort(p + 1, high, speed);
        // after sorting both sides of pivot, mark the pivot position as sorted
        if (!stopRequested && bars[p]) {
            bars[p].classList.remove('current', 'comparing', 'swapping', 'pivot');
            bars[p].classList.add('sorted');
        }
    }
}

async function partition(low, high, speed) {
    const pivot = array[high];
    let i = low;
    // mark pivot visually
    if (bars[high]) {
        bars[high].classList.add("current");
        bars[high].classList.add('pivot');
    }

    for (let j = low; j < high; j++) {
        if (stopRequested) return i;
        bars[j].classList.add("comparing");
        await sleep(200 - speed);

        if (array[j] < pivot) {
            bars[i].classList.add("swapping");
            bars[j].classList.add("swapping");
            await sleep(180 - speed);

            [array[i], array[j]] = [array[j], array[i]];
            setBarValue(bars[i], array[i]);
            setBarValue(bars[j], array[j]);
            clearState(bars[i], bars[j]);
            i++;
        }
        bars[j].classList.remove("comparing");
    }

    bars[i].classList.add("swapping");
    bars[high].classList.add("swapping");
    await sleep(180 - speed);

    [array[i], array[high]] = [array[high], array[i]];
    setBarValue(bars[i], array[i]);
    setBarValue(bars[high], array[high]);

    clearState(bars[i], bars[high]);
    // mark pivot final position as sorted
    if (!stopRequested && bars[i]) {
        // move pivot class to the final pivot index and then mark sorted
        bars[i].classList.add('pivot');
        if (bars[high]) bars[high].classList.remove('pivot');
        bars[i].classList.remove('current', 'comparing', 'swapping');
        bars[i].classList.add('sorted');
    }
    return i;
}
