document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const newArrayBtn = document.getElementById('new-array-btn');
    const sizeSlider = document.getElementById('size');
    const algorithmSelect = document.getElementById('algorithm');
    const sortBtn = document.getElementById('sort-btn');
    const barsContainer = document.getElementById('bars-container');
    const timeTakenEl = document.getElementById('time-taken');
    const comparisonsEl = document.getElementById('comparisons');
    const swapsEl = document.getElementById('swaps');
    const bestCaseEl = document.getElementById('best-case');
    const averageCaseEl = document.getElementById('average-case');
    const worstCaseEl = document.getElementById('worst-case');

    // State
    let array = [];
    let isSorting = false;
    let comparisonCount = 0;
    let swapCount = 0;

    // Time Complexities Data Object
    const complexities = {
        bubble:    { best: 'O(n)', average: 'O(n^2)', worst: 'O(n^2)' },
        selection: { best: 'O(n^2)', average: 'O(n^2)', worst: 'O(n^2)' },
        insertion: { best: 'O(n)', average: 'O(n^2)', worst: 'O(n^2)' },
        merge:     { best: 'O(n\\log n)', average: 'O(n\\log n)', worst: 'O(n\\log n)' },
        quick:     { best: 'O(n\\log n)', average: 'O(n\\log n)', worst: 'O(n^2)' },
        heap:      { best: 'O(n\\log n)', average: 'O(n\\log n)', worst: 'O(n\\log n)' }
    };

    // Function to update complexity display
    const updateComplexityDisplay = (algorithm) => {
        const { best, average, worst } = complexities[algorithm];
        
        // Render LaTeX using KaTeX
        katex.render(best, bestCaseEl, { throwOnError: false });
        katex.render(average, averageCaseEl, { throwOnError: false });
        katex.render(worst, worstCaseEl, { throwOnError: false });
    };
    
    // Reset counters and displays
    const resetStats = () => {
        comparisonCount = 0;
        swapCount = 0;
        timeTakenEl.textContent = '0.00 ms';
        comparisonsEl.textContent = '0';
        swapsEl.textContent = '0';
    };

    const generateNewArray = () => {
        array = [];
        const size = sizeSlider.value;
        for (let i = 0; i < size; i++) {
            array.push(Math.floor(Math.random() * 100) + 5);
        }
        renderBars();
        resetStats();
    };

    const renderBars = () => {
        barsContainer.innerHTML = '';
        array.forEach(value => {
            const bar = document.createElement('div');
            bar.classList.add('bar');
            bar.style.height = `${value}%`;
            barsContainer.appendChild(bar);
        });
    };
    
    const updateCounters = () => {
        comparisonsEl.textContent = comparisonCount;
        swapsEl.textContent = swapCount;
    };

    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const swap = (el1, el2) => {
        swapCount++;
        updateCounters();
        const tempHeight = el1.style.height;
        el1.style.height = el2.style.height;
        el2.style.height = tempHeight;
    };

    // --- Instrumented Sorting Algorithms (Remain the same) ---
    async function bubbleSort() {
        const bars = document.getElementsByClassName('bar');
        for (let i = 0; i < array.length - 1; i++) {
            for (let j = 0; j < array.length - i - 1; j++) {
                bars[j].classList.add('comparing');
                bars[j + 1].classList.add('comparing');
                await delay(50);
                comparisonCount++;
                updateCounters();
                if (array[j] > array[j + 1]) {
                    [array[j], array[j + 1]] = [array[j + 1], array[j]];
                    swap(bars[j], bars[j + 1]);
                    await delay(50);
                }
                bars[j].classList.remove('comparing');
                bars[j + 1].classList.remove('comparing');
            }
            bars[array.length - 1 - i].classList.add('sorted');
        }
        bars[0].classList.add('sorted');
    }
    async function selectionSort() {
        const bars = document.getElementsByClassName('bar');
        for (let i = 0; i < array.length - 1; i++) {
            let minIndex = i;
            for (let j = i + 1; j < array.length; j++) {
                bars[i].classList.add('comparing');
                bars[j].classList.add('comparing');
                await delay(50);
                
                comparisonCount++;
                updateCounters();
                if (array[j] < array[minIndex]) {
                    minIndex = j;
                }
                bars[i].classList.remove('comparing');
                bars[j].classList.remove('comparing');
            }

            if (minIndex !== i) {
                [array[i], array[minIndex]] = [array[minIndex], array[i]];
                swap(bars[i], bars[minIndex]);
                await delay(50);
            }
            bars[i].classList.add('sorted');
        }
        bars[array.length-1].classList.add('sorted');
    }

    async function insertionSort() {
        const bars = document.getElementsByClassName('bar');
        for (let i = 1; i < array.length; i++) {
            let key = array[i];
            let keyHeight = bars[i].style.height;
            let j = i - 1;
            
            bars[i].classList.add('comparing');
            await delay(50);

            while (j >= 0 && (comparisonCount++, updateCounters(), array[j] > key)) {
                bars[j].classList.add('swapping');
                array[j + 1] = array[j];
                bars[j + 1].style.height = bars[j].style.height;
                swapCount++;
                updateCounters();
                await delay(50);
                bars[j].classList.remove('swapping');
                j = j - 1;
            }
            array[j + 1] = key;
            bars[j + 1].style.height = keyHeight;
            swapCount++;
            updateCounters();
            bars[i].classList.remove('comparing');
        }
        for (let i = 0; i < array.length; i++) {
            bars[i].classList.add('sorted');
        }
    }
    
    async function mergeSort(arr, l, r) {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        await mergeSort(arr, l, m);
        await mergeSort(arr, m + 1, r);
        await merge(arr, l, m, r);
    }
    
    async function merge(arr, l, m, r) {
        const n1 = m - l + 1;
        const n2 = r - m;
        let L = new Array(n1);
        let R = new Array(n2);
        const bars = document.getElementsByClassName('bar');
    
        for (let i = 0; i < n1; i++) L[i] = arr[l + i];
        for (let j = 0; j < n2; j++) R[j] = arr[m + 1 + j];
    
        let i = 0, j = 0, k = l;
        while (i < n1 && j < n2) {
            comparisonCount++;
            updateCounters();
            bars[l + i].classList.add('comparing');
            bars[m + 1 + j].classList.add('comparing');
            await delay(50);
            if (L[i] <= R[j]) {
                arr[k] = L[i];
                bars[k].style.height = `${L[i]}%`;
                i++;
            } else {
                arr[k] = R[j];
                bars[k].style.height = `${R[j]}%`;
                j++;
            }
            swapCount++;
            updateCounters();
            bars[l+i-1]?.classList.remove('comparing');
            bars[m+1+j-1]?.classList.remove('comparing');
            k++;
        }
    
        while (i < n1) { arr[k] = L[i]; bars[k].style.height = `${L[i]}%`; swapCount++; updateCounters(); i++; k++; await delay(50);}
        while (j < n2) { arr[k] = R[j]; bars[k].style.height = `${R[j]}%`; swapCount++; updateCounters(); j++; k++; await delay(50);}
    
        for (let x = l; x <= r; x++) { bars[x].classList.add('sorted'); }
    }
    
    async function quickSort(arr, low, high) {
        if (low < high) {
            let pi = await partition(arr, low, high);
            await quickSort(arr, low, pi - 1);
            await quickSort(arr, pi + 1, high);
        }
         if (low >= 0 && high < arr.length && low === 0 && high === arr.length - 1) {
            for (let i = 0; i < arr.length; i++) {
                if(!document.getElementsByClassName('bar')[i].classList.contains('sorted'))
                document.getElementsByClassName('bar')[i].classList.add('sorted');
            }
        }
    }
    
    async function partition(arr, low, high) {
        const bars = document.getElementsByClassName('bar');
        let pivot = arr[high];
        bars[high].classList.add('comparing');
        let i = (low - 1);
    
        for (let j = low; j <= high - 1; j++) {
            bars[j].classList.add('comparing');
            await delay(50);
            comparisonCount++;
            updateCounters();
            if (arr[j] < pivot) {
                i++;
                [arr[i], arr[j]] = [arr[j], arr[i]];
                swap(bars[i], bars[j]);
            }
            bars[j].classList.remove('comparing');
        }
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        swap(bars[i+1], bars[high]);
        bars[high].classList.remove('comparing');
        bars[i+1].classList.add('sorted');
        return (i + 1);
    }
    
    async function heapSort() {
        const n = array.length;
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await heapify(array, n, i);
        }
        for (let i = n - 1; i > 0; i--) {
            const bars = document.getElementsByClassName('bar');
            [array[0], array[i]] = [array[i], array[0]];
            swap(bars[0], bars[i]);
            bars[i].classList.add('sorted');
            await delay(50);
            await heapify(array, i, 0);
        }
        document.getElementsByClassName('bar')[0].classList.add('sorted');
    }
    
    async function heapify(arr, n, i) {
        let largest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        const bars = document.getElementsByClassName('bar');
    
        if (l < n) {
            comparisonCount++;
            updateCounters();
            if (arr[l] > arr[largest]) largest = l;
        }
        if (r < n) {
            comparisonCount++;
            updateCounters();
            if(arr[r] > arr[largest]) largest = r;
        }

        if (largest !== i) {
            bars[i].classList.add('swapping');
            bars[largest].classList.add('swapping');
            await delay(50);
            [arr[i], arr[largest]] = [arr[largest], arr[i]];
            swap(bars[i], bars[largest]);
            bars[i].classList.remove('swapping');
            bars[largest].classList.remove('swapping');
            await heapify(arr, n, largest);
        }
    }
    // --- Event Listeners ---
    sortBtn.addEventListener('click', async () => {
        if (isSorting) return;
        isSorting = true;
        sortBtn.disabled = true;
        newArrayBtn.disabled = true;

        resetStats();
        const selectedAlgorithm = algorithmSelect.value;
        const bars = document.getElementsByClassName('bar');
        for (let bar of bars) { bar.classList.remove('sorted'); }

        const startTime = performance.now();
        switch (selectedAlgorithm) {
            case 'bubble': await bubbleSort(); break;
            case 'selection': await selectionSort(); break;
            case 'insertion': await insertionSort(); break;
            case 'merge': await mergeSort(array, 0, array.length - 1); break;
            case 'quick': await quickSort(array, 0, array.length - 1); break;
            case 'heap': await heapSort(); break;
        }
        const endTime = performance.now();
        timeTakenEl.textContent = `${(endTime - startTime).toFixed(2)} ms`;
        
        isSorting = false;
        sortBtn.disabled = false;
        newArrayBtn.disabled = false;
    });

    newArrayBtn.addEventListener('click', generateNewArray);
    sizeSlider.addEventListener('input', generateNewArray);
    algorithmSelect.addEventListener('change', (e) => updateComplexityDisplay(e.target.value));

    // Initial setup
    generateNewArray();
    updateComplexityDisplay(algorithmSelect.value);
});