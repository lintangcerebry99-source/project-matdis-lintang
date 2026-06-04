// ========== STATE ==========
let operasiAktif = 'tambah';

// ========== INIT ==========
window.addEventListener('DOMContentLoaded', () => {
  buatGrid();
});

// ========== OPERASI SELECTOR ==========
function setOperasi(op) {
  operasiAktif = op;

  ['btnTambah', 'btnKurang', 'btnKali', 'btnSkalar'].forEach(id => {
    document.getElementById(id).classList.remove('active');
  });

  const map = { tambah: 'btnTambah', kurang: 'btnKurang', kali: 'btnKali', skalar: 'btnSkalar' };
  document.getElementById(map[op]).classList.add('active');

  const labels = { tambah: '+', kurang: '−', kali: '×', skalar: '·' };
  document.getElementById('opLabel').textContent = labels[op];

  const matrixBBlock = document.getElementById('matrixBBlock');
  const sizeBGroup = document.getElementById('sizeBGroup');
  const skalarGroup = document.getElementById('skalarGroup');

  if (op === 'skalar') {
    matrixBBlock.style.display = 'none';
    sizeBGroup.style.display = 'none';
    skalarGroup.style.display = 'block';
    document.getElementById('opLabel').textContent = '·';
  } else {
    matrixBBlock.style.display = 'block';
    sizeBGroup.style.display = 'block';
    skalarGroup.style.display = 'none';
  }

  sembunyikanHasil();
}

// ========== BUAT GRID INPUT ==========
function buatGrid() {
  const rA = parseInt(document.getElementById('rowsA').value) || 2;
  const cA = parseInt(document.getElementById('colsA').value) || 2;
  const rB = parseInt(document.getElementById('rowsB').value) || 2;
  const cB = parseInt(document.getElementById('colsB').value) || 2;

  buatGridMatrix('gridA', rA, cA);
  buatGridMatrix('gridB', rB, cB);
  sembunyikanHasil();
}

function buatGridMatrix(idGrid, rows, cols) {
  const grid = document.getElementById(idGrid);
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  grid.innerHTML = '';

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const input = document.createElement('input');
      input.type = 'number';
      input.value = '0';
      input.id = `${idGrid}_${i}_${j}`;
      grid.appendChild(input);
    }
  }
}

// ========== BACA NILAI MATRIKS ==========
function bacaMatriks(idGrid, rows, cols) {
  const mat = [];
  for (let i = 0; i < rows; i++) {
    mat[i] = [];
    for (let j = 0; j < cols; j++) {
      const val = parseFloat(document.getElementById(`${idGrid}_${i}_${j}`).value);
      mat[i][j] = isNaN(val) ? 0 : val;
    }
  }
  return mat;
}

// ========== HITUNG OPERASI ==========
function hitungOperasi() {
  const rA = parseInt(document.getElementById('rowsA').value);
  const cA = parseInt(document.getElementById('colsA').value);
  const rB = parseInt(document.getElementById('rowsB').value);
  const cB = parseInt(document.getElementById('colsB').value);

  const A = bacaMatriks('gridA', rA, cA);
  const hasil = document.getElementById('hasilKalkulator');

  let output = '';

  if (operasiAktif === 'tambah' || operasiAktif === 'kurang') {
    const B = bacaMatriks('gridB', rB, cB);

    if (rA !== rB || cA !== cB) {
      tampilError(hasil, `Matriks A (${rA}×${cA}) dan B (${rB}×${cB}) harus berordo sama untuk operasi ${operasiAktif === 'tambah' ? 'penjumlahan' : 'pengurangan'}.`);
      return;
    }

    const C = [];
    for (let i = 0; i < rA; i++) {
      C[i] = [];
      for (let j = 0; j < cA; j++) {
        C[i][j] = operasiAktif === 'tambah' ? A[i][j] + B[i][j] : A[i][j] - B[i][j];
      }
    }

    const simbol = operasiAktif === 'tambah' ? '+' : '−';
    output += `<h3>Hasil A ${simbol} B</h3>`;
    output += `<p>Ordo: ${rA}×${cA} ${simbol} ${rB}×${cB} = ${rA}×${cA}</p>`;
    output += langkahAddsub(A, B, C, rA, cA, operasiAktif);
    output += tampilMatriksResult(C, rA, cA, `A ${simbol} B`);

  } else if (operasiAktif === 'kali') {
    const B = bacaMatriks('gridB', rB, cB);

    if (cA !== rB) {
      tampilError(hasil, `Perkalian tidak valid. Jumlah kolom A (${cA}) harus sama dengan jumlah baris B (${rB}).`);
      return;
    }

    const C = [];
    for (let i = 0; i < rA; i++) {
      C[i] = [];
      for (let j = 0; j < cB; j++) {
        C[i][j] = 0;
        for (let k = 0; k < cA; k++) {
          C[i][j] += A[i][k] * B[k][j];
        }
      }
    }

    output += `<h3>Hasil A × B</h3>`;
    output += `<p>Ordo: ${rA}×${cA} × ${rB}×${cB} = ${rA}×${cB}</p>`;
    output += langkahKali(A, B, C, rA, cA, cB);
    output += tampilMatriksResult(C, rA, cB, 'A × B');

  } else if (operasiAktif === 'skalar') {
    const k = parseFloat(document.getElementById('nilaiSkalar').value) || 0;
    const C = [];
    for (let i = 0; i < rA; i++) {
      C[i] = [];
      for (let j = 0; j < cA; j++) {
        C[i][j] = k * A[i][j];
      }
    }

    output += `<h3>Hasil ${k} · A</h3>`;
    output += `<p>Setiap elemen matriks A dikalikan dengan k = ${k}.</p>`;
    output += langkahSkalar(A, C, rA, cA, k);
    output += tampilMatriksResult(C, rA, cA, `${k} · A`);
  }

  hasil.classList.add('show');
  hasil.innerHTML = output;
}

// ========== LANGKAH-LANGKAH ==========
function langkahAddsub(A, B, C, rows, cols, op) {
  const simbol = op === 'tambah' ? '+' : '−';
  let html = '<p><strong>Langkah perhitungan (elemen per elemen):</strong></p><ul>';
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      html += `<li>Posisi (${i+1},${j+1}): ${A[i][j]} ${simbol} ${B[i][j]} = <strong>${C[i][j]}</strong></li>`;
    }
  }
  html += '</ul>';
  return html;
}

function langkahKali(A, B, C, rA, cA, cB) {
  let html = '<p><strong>Langkah perhitungan (dot product baris × kolom):</strong></p><ul>';
  for (let i = 0; i < rA; i++) {
    for (let j = 0; j < cB; j++) {
      const terms = [];
      for (let k = 0; k < cA; k++) {
        terms.push(`${A[i][k]}×${B[k][j]}`);
      }
      html += `<li>Posisi (${i+1},${j+1}): ${terms.join(' + ')} = <strong>${C[i][j]}</strong></li>`;
    }
  }
  html += '</ul>';
  return html;
}

function langkahSkalar(A, C, rows, cols, k) {
  let html = '<p><strong>Langkah perhitungan:</strong></p><ul>';
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      html += `<li>Posisi (${i+1},${j+1}): ${k} × ${A[i][j]} = <strong>${C[i][j]}</strong></li>`;
    }
  }
  html += '</ul>';
  return html;
}

function tampilMatriksResult(C, rows, cols, label) {
  let html = `<p><strong>Matriks Hasil (${label}):</strong></p>`;
  html += `<div class="result-matrix-display" style="grid-template-columns: repeat(${cols}, 1fr)">`;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      html += `<span>${formatAngka(C[i][j])}</span>`;
    }
  }
  html += '</div>';
  return html;
}

function formatAngka(n) {
  return Number.isInteger(n) ? n : parseFloat(n.toFixed(3));
}

function tampilError(el, pesan) {
  el.classList.add('show');
  el.innerHTML = `<h3>⚠ Operasi Tidak Valid</h3><p class="salah">${pesan}</p>`;
}

function sembunyikanHasil() {
  const el = document.getElementById('hasilKalkulator');
  el.classList.remove('show');
  el.innerHTML = '';
}

// ========== ISI CONTOH ==========
function isiContohKalk() {
  setOperasi('kali');

  document.getElementById('rowsA').value = 2;
  document.getElementById('colsA').value = 3;
  document.getElementById('rowsB').value = 3;
  document.getElementById('colsB').value = 2;
  buatGrid();

  const valA = [[1, 0, 2], [3, 1, 4]];
  const valB = [[2, 1], [0, 3], [1, 2]];

  setTimeout(() => {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++)
        document.getElementById(`gridA_${i}_${j}`).value = valA[i][j];

    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        document.getElementById(`gridB_${i}_${j}`).value = valB[i][j];
  }, 50);

  sembunyikanHasil();
}

// ========== RESET ==========
function resetKalkulator() {
  document.getElementById('rowsA').value = 2;
  document.getElementById('colsA').value = 2;
  document.getElementById('rowsB').value = 2;
  document.getElementById('colsB').value = 2;
  buatGrid();
  sembunyikanHasil();
}

// ========== ACCORDION ==========
function toggleContoh(nomor) {
  const konten = document.getElementById('contoh' + nomor);
  const isOpen = konten.style.display === 'block';
  konten.style.display = isOpen ? 'none' : 'block';

  const btn = konten.previousElementSibling;
  const arrow = btn.querySelector('.acc-arrow');
  if (arrow) arrow.style.transform = isOpen ? '' : 'rotate(180deg)';
}

// ========== KUIS ==========
function cekKuis() {
  const q1 = document.getElementById('q1').value.trim().toLowerCase();
  const q2 = document.getElementById('q2').value.trim().toLowerCase();
  const q3 = document.getElementById('q3').value.trim().replace(/\s/g, '').toLowerCase();
  const q4 = document.getElementById('q4').value.trim().toLowerCase();
  const q5 = document.getElementById('q5').value.trim();

  let skor = 0;
  let pembahasan = '<h3>Pembahasan Kuis</h3>';

  if (q1.includes('ordo') || q1.includes('ukuran') || q1.includes('sama') || q1.includes('dimensi')) {
    skor++;
    pembahasan += '<p class="benar">✓ No. 1 Benar — Dua matriks dapat dijumlahkan jika berordo sama.</p>';
  } else {
    pembahasan += '<p class="salah">✗ No. 1 Salah — Jawaban: <strong>ordo</strong> yang sama.</p>';
  }

  if (q2 === 'ya' || q2 === 'bisa' || q2 === 'iya') {
    skor++;
    pembahasan += '<p class="benar">✓ No. 2 Benar — A (2×3) × B (3×4) valid karena kolom A = baris B = 3.</p>';
  } else {
    pembahasan += '<p class="salah">✗ No. 2 Salah — Jawabannya: <strong>Ya</strong>. Kolom A (3) = Baris B (3).</p>';
  }

  if (q3 === '2x4' || q3 === '2×4') {
    skor++;
    pembahasan += '<p class="benar">✓ No. 3 Benar — A (2×3) × B (3×4) menghasilkan matriks 2×4.</p>';
  } else {
    pembahasan += '<p class="salah">✗ No. 3 Salah — Jawaban: <strong>2×4</strong>. Ordo hasil = baris A × kolom B.</p>';
  }

  if (q4 === 'tidak' || q4 === 'tidak selalu' || q4 === 'bukan' || q4 === 'nggak' || q4 === 'gak' || q4 === 'ga') {
    skor++;
    pembahasan += '<p class="benar">✓ No. 4 Benar — Perkalian matriks tidak bersifat komutatif (A×B ≠ B×A umumnya).</p>';
  } else {
    pembahasan += '<p class="salah">✗ No. 4 Salah — Jawabannya: <strong>Tidak</strong>. Perkalian matriks TIDAK komutatif.</p>';
  }

  if (q5 === '6') {
    skor++;
    pembahasan += '<p class="benar">✓ No. 5 Benar — k×a₁₁ = 2 × 3 = 6.</p>';
  } else {
    pembahasan += '<p class="salah">✗ No. 5 Salah — Jawaban: <strong>6</strong>. Elemen (1,1) = 2 × 3 = 6.</p>';
  }

  const nilaiPersen = (skor / 5) * 100;
  let grade = '';
  if (skor === 5) grade = '🏆 Sempurna!';
  else if (skor >= 4) grade = '⭐ Sangat Baik!';
  else if (skor >= 3) grade = '👍 Cukup Baik';
  else grade = '📚 Perlu Belajar Lagi';

  const hasil = document.getElementById('hasilKuis');
  hasil.classList.add('show');
  hasil.innerHTML = `
    <h3>Hasil Kuis</h3>
    <p style="font-size:28px;font-family:'Syne',sans-serif;font-weight:800;margin:8px 0">
      ${skor} / 5 <span style="font-size:18px;color:#a78bfa">(${nilaiPersen}%)</span>
    </p>
    <p style="font-size:18px;margin-bottom:18px">${grade}</p>
    ${pembahasan}
  `;
}