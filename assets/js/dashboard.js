// Dashboard JavaScript with Chart.js
let trendsChart, cropChart;

document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
});

function loadDashboardData() {
    fetch('backend/api.php?action=get_dashboard_data')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                updateDashboardCards(data.data);
                createTrendsChart(data.data.trends);
                createCropChart(data.data.cropDistribution);
                updateRecentUpdates(data.data.notifications);
            } else {
                console.error('Failed to load dashboard data:', data.message);
            }
        })
        .catch(error => {
            console.error('Error loading dashboard data:', error);
        });
}

function updateDashboardCards(data) {
    // Update total harvests
    document.getElementById('totalHarvests').textContent = data.totalHarvests || '0';
    
    // Update active farmers
    document.getElementById('activeFarmers').textContent = data.activeFarmers || '0';
    
    // Update crops in season
    const cropsCount = data.cropsInSeason ? data.cropsInSeason.length : 0;
    document.getElementById('cropsInSeason').textContent = cropsCount;
    
    const cropsList = document.getElementById('cropsList');
    if (data.cropsInSeason && data.cropsInSeason.length > 0) {
        cropsList.textContent = data.cropsInSeason.join(', ');
    } else {
        cropsList.textContent = 'No crops in current season';
    }
    
    // Update storage capacity
    document.getElementById('storageLeft').textContent = data.storageLeft + '%' || '0%';
}

function createTrendsChart(trendsData) {
    const ctx = document.getElementById('trendsChart').getContext('2d');
    
    // Prepare data for all 12 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = new Array(12).fill(0);
    
    // Fill in actual data
    if (trendsData) {
        trendsData.forEach(item => {
            if (item.month >= 1 && item.month <= 12) {
                data[item.month - 1] = parseFloat(item.total) || 0;
            }
        });
    }
    
    // Create sample trend data if no real data exists
    if (data.every(val => val === 0)) {
        const sampleData = [20, 25, 30, 45, 35, 60, 40, 55, 35, 40, 30, 25];
        data.splice(0, 12, ...sampleData);
    }
    
    if (trendsChart) {
        trendsChart.destroy();
    }
    
    trendsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Harvest Quantity (tons)',
                data: data,
                borderColor: '#4a7c59',
                backgroundColor: 'rgba(74, 124, 89, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function createCropChart(cropData) {
    const ctx = document.getElementById('cropChart').getContext('2d');
    
    let labels = [];
    let data = [];
    let colors = ['#4a7c59', '#6b9b7a', '#8db89a', '#aed5ba', '#cfe2da'];
    
    if (cropData && cropData.length > 0) {
        labels = cropData.map(item => item.crop_type);
        data = cropData.map(item => parseFloat(item.total));
    } else {
        // Sample data if no real data exists
        labels = ['Maize', 'Beans', 'Wheat'];
        data = [45, 25, 30];
    }
    
    if (cropChart) {
        cropChart.destroy();
    }
    
    cropChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                }
            }
        }
    });
}

function updateRecentUpdates(notifications) {
    const updatesContainer = document.getElementById('recentUpdates');
    
    if (!notifications || notifications.length === 0) {
        updatesContainer.innerHTML = `
            <div class="update-item">
                <span class="update-icon">[+]</span>
                <span class="update-text">New harvest record added by Farmer John</span>
            </div>
            <div class="update-item">
                <span class="update-icon">[!]</span>
                <span class="update-text">Storage levels low in Region B</span>
            </div>
        `;
        return;
    }
    
    const updatesHTML = notifications.slice(0, 5).map(notification => {
        const icon = notification.type === 'alert' ? '[!]' : '[+]';
        return `
            <div class="update-item">
                <span class="update-icon">${icon}</span>
                <span class="update-text">${notification.message}</span>
            </div>
        `;
    }).join('');
    
    updatesContainer.innerHTML = updatesHTML;
}
