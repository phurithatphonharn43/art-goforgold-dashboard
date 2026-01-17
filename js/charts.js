// ===== TRADING DASHBOARD - CHARTS & GOOGLE SHEETS INTEGRATION =====

// Chart.js Configuration
const chartColors = {
    profit: '#22C55E',
    loss: '#EF4444',
    gold: '#D4AF37',
    goldLight: '#F4C430',
    background: 'rgba(212, 175, 55, 0.1)',
    gridLines: 'rgba(255, 255, 255, 0.1)',
    text: '#9CA3AF'
};

// Sample Data (will be replaced by Google Sheets data)
let monthlyData = {
    labels: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
    profits: [12.5, 8.3, -5.2, 15.8, 22.1, -3.4, 18.7, 9.5, 14.2, -2.1, 25.3, 19.8],
    winRate: [58, 62, 45, 67, 72, 48, 65, 55, 63, 52, 75, 68],
    totalTrades: [45, 52, 38, 61, 48, 55, 42, 50, 47, 53, 58, 49]
};

// Main Chart Instance
let monthlyChart = null;
let winRateChart = null;

// Initialize Monthly P&L Chart
function initMonthlyChart() {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;

    // Destroy existing chart if any
    if (monthlyChart) {
        monthlyChart.destroy();
    }

    const gradientProfit = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    gradientProfit.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
    gradientProfit.addColorStop(1, 'rgba(34, 197, 94, 0)');

    const gradientLoss = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    gradientLoss.addColorStop(0, 'rgba(239, 68, 68, 0.3)');
    gradientLoss.addColorStop(1, 'rgba(239, 68, 68, 0)');

    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthlyData.labels,
            datasets: [{
                label: 'กำไร/ขาดทุน (%)',
                data: monthlyData.profits,
                backgroundColor: monthlyData.profits.map(v => v >= 0 ? chartColors.profit : chartColors.loss),
                borderColor: monthlyData.profits.map(v => v >= 0 ? chartColors.profit : chartColors.loss),
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1A1A1A',
                    titleColor: '#FFFFFF',
                    bodyColor: '#9CA3AF',
                    borderColor: '#3D3D3D',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    callbacks: {
                        label: function (context) {
                            const value = context.raw;
                            const prefix = value >= 0 ? '+' : '';
                            return `${prefix}${value}%`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: chartColors.text,
                        font: {
                            family: 'Kanit'
                        }
                    }
                },
                y: {
                    grid: {
                        color: chartColors.gridLines,
                        drawBorder: false
                    },
                    ticks: {
                        color: chartColors.text,
                        font: {
                            family: 'Kanit'
                        },
                        callback: function (value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Initialize Win Rate Chart
function initWinRateChart() {
    const ctx = document.getElementById('winRateChart');
    if (!ctx) return;

    if (winRateChart) {
        winRateChart.destroy();
    }

    winRateChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthlyData.labels,
            datasets: [{
                label: 'Win Rate (%)',
                data: monthlyData.winRate,
                borderColor: chartColors.gold,
                backgroundColor: chartColors.background,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: chartColors.gold,
                pointBorderColor: '#1A1A1A',
                pointBorderWidth: 2,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1A1A1A',
                    titleColor: '#FFFFFF',
                    bodyColor: '#9CA3AF',
                    borderColor: chartColors.gold,
                    borderWidth: 1,
                    cornerRadius: 8,
                    callbacks: {
                        label: function (context) {
                            return `Win Rate: ${context.raw}%`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: chartColors.text,
                        font: {
                            family: 'Kanit'
                        }
                    }
                },
                y: {
                    min: 0,
                    max: 100,
                    grid: {
                        color: chartColors.gridLines
                    },
                    ticks: {
                        color: chartColors.text,
                        stepSize: 20,
                        callback: function (value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Google Sheets Integration
// This function will be called when data is fetched from Google Sheets
function fetchDataFromGoogleSheets() {
    // Check if running inside Google Apps Script environment
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        showLoadingState();

        google.script.run
            .withSuccessHandler(onDataFetched)
            .withFailureHandler(onDataFetchError)
            .getMonthlyData();
    } else {
        console.log('📊 Using sample data (Google Sheets not available)');
        // Use sample data when not in Google Apps Script environment
        updateChartsWithData(monthlyData);
    }
}

// Handle successful data fetch from Google Sheets
function onDataFetched(data) {
    hideLoadingState();

    if (data && data.labels && data.profits) {
        monthlyData = data;
        updateChartsWithData(data);
        updateStatsDisplay(data);
        console.log('✅ Data fetched from Google Sheets successfully');
    } else {
        console.error('❌ Invalid data format from Google Sheets');
        onDataFetchError('Invalid data format');
    }
}

// Handle data fetch error
function onDataFetchError(error) {
    hideLoadingState();
    console.error('❌ Error fetching data from Google Sheets:', error);

    // Show error message to user
    const errorContainer = document.getElementById('data-error');
    if (errorContainer) {
        errorContainer.style.display = 'block';
        errorContainer.textContent = 'ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง';
    }

    // Fall back to sample data
    updateChartsWithData(monthlyData);
}

// Update charts with new data
function updateChartsWithData(data) {
    if (monthlyChart) {
        monthlyChart.data.labels = data.labels;
        monthlyChart.data.datasets[0].data = data.profits;
        monthlyChart.data.datasets[0].backgroundColor = data.profits.map(v =>
            v >= 0 ? chartColors.profit : chartColors.loss
        );
        monthlyChart.update();
    }

    if (winRateChart && data.winRate) {
        winRateChart.data.labels = data.labels;
        winRateChart.data.datasets[0].data = data.winRate;
        winRateChart.update();
    }
}

// Update statistics display
function updateStatsDisplay(data) {
    // Calculate totals
    const totalProfit = data.profits.reduce((a, b) => a + b, 0);
    const avgWinRate = data.winRate ?
        data.winRate.reduce((a, b) => a + b, 0) / data.winRate.length : 0;
    const totalTrades = data.totalTrades ?
        data.totalTrades.reduce((a, b) => a + b, 0) : 0;

    // Update DOM elements
    const profitEl = document.getElementById('total-profit');
    const winRateEl = document.getElementById('avg-win-rate');
    const tradesEl = document.getElementById('total-trades');

    if (profitEl) {
        profitEl.textContent = (totalProfit >= 0 ? '+' : '') + totalProfit.toFixed(1) + '%';
        profitEl.className = totalProfit >= 0 ? 'stat-number win' : 'stat-number loss';
    }
    if (winRateEl) {
        winRateEl.textContent = avgWinRate.toFixed(0) + '%';
    }
    if (tradesEl) {
        tradesEl.textContent = totalTrades;
    }
}

// Loading State
function showLoadingState() {
    const chartContainers = document.querySelectorAll('.chart-container');
    chartContainers.forEach(container => {
        const loader = document.createElement('div');
        loader.className = 'chart-loader';
        loader.innerHTML = '<div class="loading"></div><span>กำลังโหลดข้อมูล...</span>';
        container.appendChild(loader);
    });
}

function hideLoadingState() {
    document.querySelectorAll('.chart-loader').forEach(el => el.remove());
}

// Refresh Data Button Handler
function refreshData() {
    fetchDataFromGoogleSheets();
}

// Initialize Charts on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Chart.js to load
    if (typeof Chart !== 'undefined') {
        initMonthlyChart();
        initWinRateChart();
        fetchDataFromGoogleSheets();
        console.log('📈 Charts initialized successfully!');
    } else {
        console.error('❌ Chart.js not loaded');
    }
});

// Export functions for external use
window.TradingCharts = {
    refreshData,
    updateChartsWithData,
    initMonthlyChart,
    initWinRateChart
};
