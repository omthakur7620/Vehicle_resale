// Theme Toggle Function
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    html.setAttribute('data-theme', newTheme);
    
    const themeIcon = document.getElementById('theme-icon');
    const themeText = document.getElementById('theme-text');
    
    if (newTheme === 'dark') {
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Light Mode';
    } else {
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Dark Mode';
    }
    
    localStorage.setItem('theme', newTheme);
}

// Load saved theme on page load
window.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.getElementById('theme-icon').textContent = '☀️';
        document.getElementById('theme-text').textContent = 'Light Mode';
    }
});

// Form submission and calculation
document.getElementById('vehicleForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const purchaseYear = parseInt(document.getElementById('purchaseYear').value);
    const purchasePrice = parseFloat(document.getElementById('purchasePrice').value);
    const kmDriven = parseFloat(document.getElementById('kmDriven').value);
    const fuelType = document.getElementById('fuelType').value;
    const transmission = document.getElementById('transmission').value;
    const owners = parseInt(document.getElementById('owners').value);
    const condition = document.getElementById('condition').value;
    const serviceHistory = document.getElementById('serviceHistory').value;

    const currentYear = 2025;
    const vehicleAge = currentYear - purchaseYear;

    // Base depreciation calculation
    let depreciationRate = 0;
    
    // Age-based depreciation (most significant factor)
    if (vehicleAge <= 1) depreciationRate = 0.15;
    else if (vehicleAge <= 2) depreciationRate = 0.25;
    else if (vehicleAge <= 3) depreciationRate = 0.35;
    else if (vehicleAge <= 5) depreciationRate = 0.45;
    else if (vehicleAge <= 7) depreciationRate = 0.55;
    else if (vehicleAge <= 10) depreciationRate = 0.65;
    else depreciationRate = 0.75;

    // Mileage factor
    const avgKmPerYear = 15000;
    const expectedKm = vehicleAge * avgKmPerYear;
    let mileageDepreciation = 0;
    
    if (kmDriven > expectedKm * 1.5) mileageDepreciation = 0.15;
    else if (kmDriven > expectedKm * 1.2) mileageDepreciation = 0.10;
    else if (kmDriven > expectedKm) mileageDepreciation = 0.05;
    else if (kmDriven < expectedKm * 0.5) mileageDepreciation = -0.05;

    // Condition factor
    let conditionAdjustment = 0;
    if (condition === 'Excellent') conditionAdjustment = -0.05;
    else if (condition === 'Good') conditionAdjustment = 0;
    else if (condition === 'Fair') conditionAdjustment = 0.08;
    else if (condition === 'Poor') conditionAdjustment = 0.15;

    // Ownership factor
    let ownershipDepreciation = 0;
    if (owners === 1) ownershipDepreciation = 0;
    else if (owners === 2) ownershipDepreciation = 0.05;
    else if (owners === 3) ownershipDepreciation = 0.10;
    else ownershipDepreciation = 0.15;

    // Service history factor
    let serviceAdjustment = 0;
    if (serviceHistory === 'Full') serviceAdjustment = -0.03;
    else if (serviceHistory === 'Partial') serviceAdjustment = 0.02;
    else serviceAdjustment = 0.05;

    // Fuel type bonus/penalty
    let fuelAdjustment = 0;
    if (fuelType === 'Electric') fuelAdjustment = -0.05;
    else if (fuelType === 'Diesel' && vehicleAge < 5) fuelAdjustment = -0.02;
    else if (fuelType === 'CNG') fuelAdjustment = -0.03;

    // Transmission bonus
    let transmissionAdjustment = 0;
    if (transmission === 'Automatic' || transmission === 'CVT') transmissionAdjustment = -0.02;

    // Calculate total depreciation
    const totalDepreciation = depreciationRate + mileageDepreciation + conditionAdjustment + 
                            ownershipDepreciation + serviceAdjustment + fuelAdjustment + transmissionAdjustment;

    // Ensure depreciation stays within reasonable bounds
    const finalDepreciation = Math.max(0.1, Math.min(0.85, totalDepreciation));

    // Calculate resale value
    const resaleValue = purchasePrice * (1 - finalDepreciation);
    const priceRangeLow = resaleValue * 0.92;
    const priceRangeHigh = resaleValue * 1.08;

    // Display results
    document.getElementById('placeholderSection').classList.add('hidden');
    document.getElementById('resultSection').classList.remove('hidden');
    
    // Update result values
    document.getElementById('resaleValue').textContent = '₹' + Math.round(resaleValue).toLocaleString('en-IN');
    document.getElementById('depreciationPercent').textContent = Math.round(finalDepreciation * 100) + '%';
    document.getElementById('vehicleAge').textContent = vehicleAge + ' yrs';
    document.getElementById('priceRange').textContent = '₹' + Math.round(priceRangeLow).toLocaleString('en-IN') + 
                                                       ' - ₹' + Math.round(priceRangeHigh).toLocaleString('en-IN');

    // Update chart bars with animation
    setTimeout(() => {
        const agePercent = Math.round((depreciationRate / finalDepreciation) * 100);
        const mileagePercent = Math.round((Math.abs(mileageDepreciation) / finalDepreciation) * 100);
        const conditionPercent = Math.round((Math.abs(conditionAdjustment) / finalDepreciation) * 100);
        const ownershipPercent = Math.round((ownershipDepreciation / finalDepreciation) * 100);

        document.getElementById('ageFactor').style.width = agePercent + '%';
        document.getElementById('ageFactor').textContent = agePercent + '%';
        
        document.getElementById('mileageFactor').style.width = mileagePercent + '%';
        document.getElementById('mileageFactor').textContent = mileagePercent + '%';
        
        document.getElementById('conditionFactor').style.width = conditionPercent + '%';
        document.getElementById('conditionFactor').textContent = conditionPercent + '%';
        
        document.getElementById('ownershipFactor').style.width = ownershipPercent + '%';
        document.getElementById('ownershipFactor').textContent = ownershipPercent + '%';
    }, 100);

    // Scroll to results on mobile
    if (window.innerWidth <= 768) {
        document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
});