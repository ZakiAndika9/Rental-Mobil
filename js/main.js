// ===== BOOKED DATES DATA =====
// Format: carName -> array of booked dates (YYYY-MM-DD)
const bookedDates = {
  'Calya Merah': ['2026-06-02', '2026-06-05', '2026-06-06', '2026-06-10', '2026-06-24', '2026-06-25'],
  'Calya Silver': ['2026-06-03', '2026-06-04', '2026-06-07', '2026-06-12', '2026-06-13', '2026-06-22', '2026-06-23']
};

// ===== FORM VALIDATION =====

// Validasi nama (hanya huruf dan spasi, tidak boleh angka)
function validateNama(nama) {
  return /^[a-zA-Z\s]*$/.test(nama);
}

// Validasi nomor telepon (hanya angka)
function validateTelepon(telepon) {
  return /^[0-9]*$/.test(telepon);
}

// Setup input validation listeners
// Global State for Calendar Navigation
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth(); // 0-based

// Helper to format date as YYYY-MM-DD
function formatDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Helper to get descriptive text for selected range
function getSelectedRangeText() {
  const startStr = document.getElementById('tgl-mulai').value;
  const endStr = document.getElementById('tgl-selesai').value;
  
  if (startStr && endStr) {
    if (startStr === endStr) {
      return `Pilihan sewa: <strong>${formatTanggal(startStr)}</strong> (1 Hari)`;
    }
    const start = new Date(startStr + 'T00:00:00');
    const end = new Date(endStr + 'T00:00:00');
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    return `Pilihan sewa: <strong>${formatTanggal(startStr)}</strong> s/d <strong>${formatTanggal(endStr)}</strong> (${days} Hari)`;
  } else if (startStr) {
    return `Pilih tanggal selesai sewa (klik tanggal kedua di kalender). Tanggal mulai: <strong>${formatTanggal(startStr)}</strong>`;
  } else {
    return `Silakan klik pada tanggal kalender untuk memilih <strong>Tanggal Mulai</strong> sewa.`;
  }
}

// Prev/Next month handlers
function prevCalendarMonth() {
  const now = new Date();
  if (currentYear === now.getFullYear() && currentMonth <= now.getMonth()) {
    return;
  }
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  displayAvailabilityCalendar();
}

function nextCalendarMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  displayAvailabilityCalendar();
}

// Handler for calendar date click selection
function selectCalendarDate(dateStr) {
  const startInput = document.getElementById('tgl-mulai');
  const endInput = document.getElementById('tgl-selesai');
  const kendaraan = document.getElementById('pilih-kendaraan').value;
  
  const booked = bookedDates[kendaraan] || [];
  
  if (!startInput.value || (startInput.value && endInput.value)) {
    // First click, or resetting selection
    startInput.value = dateStr;
    endInput.value = '';
  } else {
    // Second click (selecting end date)
    const startDate = new Date(startInput.value + 'T00:00:00');
    const endDate = new Date(dateStr + 'T00:00:00');
    
    if (endDate < startDate) {
      // If end date is before start date, treat this as the new start date
      startInput.value = dateStr;
      endInput.value = '';
    } else {
      // Check if there are booked dates in the range [startDate, endDate]
      let hasBookedInRange = false;
      const startIter = new Date(startDate);
      while (startIter <= endDate) {
        const iterStr = formatDateStr(startIter);
        if (booked.includes(iterStr)) {
          hasBookedInRange = true;
          break;
        }
        startIter.setDate(startIter.getDate() + 1);
      }
      
      if (hasBookedInRange) {
        showError('Rentang sewa melewati tanggal yang sudah dipesan. Pilih rentang lain.');
        startInput.value = dateStr;
        endInput.value = '';
      } else {
        endInput.value = dateStr;
      }
    }
  }
  
  displayAvailabilityCalendar();
}

// Display availability calendar di form berdasarkan kendaraan yang dipilih
function displayAvailabilityCalendar() {
  const kendaraan = document.getElementById('pilih-kendaraan').value;
  const calendarContainer = document.getElementById('availability-calendar');
  
  if (!calendarContainer) return;
  
  if (!kendaraan) {
    calendarContainer.style.display = 'none';
    calendarContainer.innerHTML = '';
    return;
  }
  
  calendarContainer.style.display = 'block';
  
  const monthDate = new Date(currentYear, currentMonth, 1);
  const monthName = monthDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  
  let calendarHTML = `
    <div class="form-calendar">
      <div class="cal-nav-header">
        <button type="button" class="cal-nav-btn prev-btn" onclick="prevCalendarMonth()">&larr;</button>
        <div class="cal-header">${monthName}</div>
        <button type="button" class="cal-nav-btn next-btn" onclick="nextCalendarMonth()">&rarr;</button>
      </div>
      <div class="cal-grid">
        <span class="cal-day-header">Min</span>
        <span class="cal-day-header">Sen</span>
        <span class="cal-day-header">Sel</span>
        <span class="cal-day-header">Rab</span>
        <span class="cal-day-header">Kam</span>
        <span class="cal-day-header">Jum</span>
        <span class="cal-day-header">Sab</span>
  `;
  
  for (let i = 0; i < firstDay; i++) {
    calendarHTML += '<span class="cal-empty"></span>';
  }
  
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const booked = bookedDates[kendaraan] || [];
  
  for (let day = 1; day <= daysInMonth; day++) {
    const currentDate = new Date(currentYear, currentMonth, day);
    const dateStr = formatDateStr(currentDate);
    
    let dayClass = 'cal-day-available';
    let isClickable = true;
    
    if (currentDate < today) {
      dayClass = 'cal-day-past';
      isClickable = false;
    } else if (booked.includes(dateStr)) {
      dayClass = 'cal-day-booked';
      isClickable = false;
    } else {
      const startStr = document.getElementById('tgl-mulai').value;
      const endStr = document.getElementById('tgl-selesai').value;
      
      if (startStr && dateStr === startStr) {
        dayClass = 'cal-day-selected-start';
      } else if (endStr && dateStr === endStr) {
        dayClass = 'cal-day-selected-end';
      } else if (startStr && endStr) {
        const start = new Date(startStr + 'T00:00:00');
        const end = new Date(endStr + 'T00:00:00');
        if (currentDate > start && currentDate < end) {
          dayClass = 'cal-day-range';
        }
      }
    }
    
    const clickAttr = isClickable ? `onclick="selectCalendarDate('${dateStr}')"` : '';
    calendarHTML += `<span class="cal-day ${dayClass}" ${clickAttr}>${day}</span>`;
  }
  
  calendarHTML += `
      </div>
      <div class="cal-legend-form">
        <span><span class="legend-dot-form available"></span> Tersedia</span>
        <span><span class="legend-dot-form booked"></span> Dipesan</span>
        <span><span class="legend-dot-form selected"></span> Pilihan Anda</span>
      </div>
      <div class="cal-selection-info" id="cal-selection-info">
        ${getSelectedRangeText()}
      </div>
    </div>
  `;
  
  calendarContainer.innerHTML = calendarHTML;
  
  const prevBtn = calendarContainer.querySelector('.prev-btn');
  const now = new Date();
  if (prevBtn && currentYear === now.getFullYear() && currentMonth <= now.getMonth()) {
    prevBtn.disabled = true;
    prevBtn.style.opacity = '0.3';
    prevBtn.style.cursor = 'not-allowed';
  }
}

// Setup input validation listeners
document.addEventListener('DOMContentLoaded', function() {
  const namaInput = document.getElementById('nama');
  const telpInput = document.getElementById('telp');
  const kendaraanSelect = document.getElementById('pilih-kendaraan');

  if (namaInput) {
    namaInput.addEventListener('input', function(e) {
      let value = this.value;
      if (!validateNama(value)) {
        this.value = value.replace(/[^a-zA-Z\s]/g, '');
      }
    });

    namaInput.addEventListener('blur', function() {
      if (this.value.trim() === '') {
        this.classList.add('error-field');
      } else {
        this.classList.remove('error-field');
      }
    });
  }

  if (telpInput) {
    telpInput.addEventListener('input', function(e) {
      let value = this.value;
      if (!validateTelepon(value)) {
        this.value = value.replace(/[^0-9]/g, '');
      }
      if (this.value.length > 13) {
        this.value = this.value.slice(0, 13);
      }
    });

    telpInput.addEventListener('blur', function() {
      if (this.value.length < 10) {
        this.classList.add('error-field');
        showError('Nomor telepon minimal 10 digit');
      } else {
        this.classList.remove('error-field');
      }
    });
  }

  if (kendaraanSelect) {
    kendaraanSelect.addEventListener('change', function() {
      document.getElementById('tgl-mulai').value = '';
      document.getElementById('tgl-selesai').value = '';
      const today = new Date();
      currentYear = today.getFullYear();
      currentMonth = today.getMonth();
      displayAvailabilityCalendar();
    });
  }

  displayAvailabilityCalendar();
});

// Compatibility wrapper for validateDateRange
function validateDateRange() {
  const tglMulai = document.getElementById('tgl-mulai').value;
  const tglSelesai = document.getElementById('tgl-selesai').value;
  if (!tglMulai || !tglSelesai) {
    return false;
  }
  return true;
}

// Function toggle alamat pengantaran
function toggleAntar(show) {
  document.getElementById('alamat-antar').style.display = show ? 'block' : 'none';
}

// Show error message
function showError(message) {
  // Remove previous error message
  const existingError = document.querySelector('.error-message');
  if (existingError) {
    existingError.remove();
  }

  // Create and show error
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.textContent = message;
  
  const form = document.querySelector('.booking-form');
  if (form) {
    form.insertBefore(errorDiv, form.firstChild);
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
}

// Main form submission handler
function handleSubmit(e) {
  e.preventDefault();

  // Get form values
  const nama = document.getElementById('nama').value.trim();
  const telp = document.getElementById('telp').value.trim();
  const tglMulai = document.getElementById('tgl-mulai').value;
  const tglSelesai = document.getElementById('tgl-selesai').value;
  const kendaraan = document.getElementById('pilih-kendaraan').value.trim();
  const penyerahan = document.querySelector('input[name="penyerahan"]:checked').value;
  const alamat = document.getElementById('alamat').value.trim();
  const catatan = document.getElementById('catatan').value.trim();

  // Validasi Nama
  if (!nama || !validateNama(nama)) {
    showError('Nama harus diisi dengan huruf dan spasi saja (tanpa angka)');
    return;
  }

  // Validasi Telepon
  if (!telp || !validateTelepon(telp) || telp.length < 10) {
    showError('Nomor telepon harus diisi dengan angka (minimal 10 digit)');
    return;
  }

  // Validasi kendaraan (HARUS SEBELUM TANGGAL)
  if (!kendaraan || kendaraan === '') {
    showError('Pilih jenis kendaraan terlebih dahulu');
    return;
  }

  // Validasi tanggal
  if (!tglMulai || !tglSelesai) {
    showError('Tanggal mulai dan selesai harus diisi');
    return;
  }

  // Validasi range tanggal
  if (!validateDateRange()) {
    return;
  }

  // Validasi alamat pengantaran jika dipilih
  if (penyerahan === 'diantar' && !alamat) {
    showError('Alamat pengantaran harus diisi');
    return;
  }

  // Format pesan profesional untuk WhatsApp (tanpa emoji)
  const start = new Date(tglMulai + 'T00:00:00');
  const end = new Date(tglSelesai + 'T00:00:00');
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

  let lines = [];
  lines.push('═══════════════════════════');
  lines.push('*PEMESANAN RENTAL MOBIL*');
  lines.push('*ALFIYYAH TRANS*');
  lines.push('═══════════════════════════');
  lines.push('');
  lines.push('*Data Pemesan*');
  lines.push(`Nama       : ${nama}`);
  lines.push(`WhatsApp   : ${telp}`);
  lines.push('');
  lines.push('*Detail Kendaraan*');
  lines.push(`Jenis      : ${kendaraan}`);
  lines.push('');
  lines.push('*Jadwal Pemesanan*');
  lines.push(`Mulai      : ${formatTanggal(tglMulai)}`);
  lines.push(`Selesai    : ${formatTanggal(tglSelesai)}`);
  lines.push(`Durasi     : ${days} hari`);
  lines.push('');
  lines.push('*Opsi Penyerahan*');
  if (penyerahan === 'diambil') {
    lines.push('Diambil sendiri di lokasi:');
    lines.push('Jl. Telaga Bening RT 04 RW 01, Sampang, Cilacap');
  } else {
    lines.push('Diantar ke lokasi pemesan');
    if (alamat) {
      lines.push(`Alamat: ${alamat}`);
    }
  }

  if (catatan) {
    lines.push('');
    lines.push('*Catatan Tambahan*');
    lines.push(catatan);
  }

  lines.push('');
  lines.push('───────────────────────────');
  lines.push('Mohon konfirmasi ketersediaan dan informasi pembayaran.');
  lines.push('Terima kasih.');

  const pesan = encodeURIComponent(lines.join('\n'));

  // Buka WhatsApp dengan pesan
  window.open(`https://wa.me/6285842522784?text=${pesan}`, '_blank');
}

// Helper function to format tanggal
function formatTanggal(dateStr) {
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('id-ID', options);
}

// Function to select vehicle from card buttons
function selectVehicle(vehicleName) {
  const select = document.getElementById('pilih-kendaraan');
  if (select) {
    select.value = vehicleName;
    // Trigger change event manually to update calendar and constraints
    const event = new Event('change');
    select.dispatchEvent(event);
  }
}
