import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generateReceiptPDF = async (booking, car) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  
  // Helper function to format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate duration and total
  const calculateDuration = () => {
    const pickup = new Date(booking.pickupDateTime);
    const returnDate = new Date(booking.returnDateTime);
    const diffTime = Math.abs(returnDate - pickup);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const duration = calculateDuration();
  const total = car.pricePerDay * duration;

  // PDF Colors
  const primaryColor = [79, 70, 229]; // Indigo
  const secondaryColor = [236, 72, 153]; // Pink
  const textColor = [31, 41, 55]; // Gray-800
  const lightGray = [156, 163, 175]; // Gray-400

  // Header
  pdf.setFillColor(...primaryColor);
  pdf.rect(0, 0, 210, 40, 'F');
  
  // Company name
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(28);
  pdf.setFont('helvetica', 'bold');
  pdf.text('RidePe', 20, 25);
  
  // Tagline
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Drive the future with style and comfort', 20, 32);

  // Receipt number
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.text('Receipt #', 150, 18);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text(booking._id?.toString().slice(-8).toUpperCase() || 'N/A', 150, 28);

  // Booking Status
  pdf.setTextColor(...textColor);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('✅ Booking Confirmed', 20, 55);
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Your booking was successfully processed!', 20, 62);

  // Vehicle Details Section
  let yPos = 80;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(20, yPos - 5, 170, 45, 'F');
  
  pdf.setTextColor(...primaryColor);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('🚗 Vehicle Details', 25, yPos + 5);

  pdf.setTextColor(...textColor);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  yPos += 15;
  pdf.text(`Model: ${car.make} ${car.model}`, 25, yPos);
  pdf.text(`Year: ${car.year}`, 110, yPos);
  
  yPos += 8;
  pdf.text(`Fuel Type: ${car.fuelType}`, 25, yPos);
  pdf.text(`Seats: ${car.seats}`, 110, yPos);
  
  yPos += 8;
  pdf.text(`Price per Day: ₹${car.pricePerDay}`, 25, yPos);
  pdf.text(`Duration: ${duration} days`, 110, yPos);

  // Total amount (highlighted)
  yPos += 12;
  pdf.setFillColor(...primaryColor);
  pdf.rect(25, yPos - 3, 160, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`Total Amount: ₹${total}`, 27, yPos + 2);

  // Booking Information Section
  yPos += 25;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(20, yPos - 5, 170, 35, 'F');
  
  pdf.setTextColor(...primaryColor);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('📅 Booking Information', 25, yPos + 5);

  pdf.setTextColor(...textColor);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  yPos += 15;
  pdf.text(`Pickup: ${formatDate(booking.pickupDateTime)}`, 25, yPos);
  
  yPos += 8;
  pdf.text(`Return: ${formatDate(booking.returnDateTime)}`, 25, yPos);
  
  yPos += 8;
  pdf.text(`Status: ${booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}`, 25, yPos);

  // Customer Information Section
  yPos += 25;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(20, yPos - 5, 170, 35, 'F');
  
  pdf.setTextColor(...primaryColor);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('👤 Customer Information', 25, yPos + 5);

  pdf.setTextColor(...textColor);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  yPos += 15;
  pdf.text(`Name: ${booking.fullName}`, 25, yPos);
  pdf.text(`Mobile: ${booking.mobile}`, 110, yPos);
  
  yPos += 8;
  pdf.text(`Email: ${booking.email}`, 25, yPos);
  
  yPos += 8;
  pdf.text(`Location: ${booking.location}`, 25, yPos);

  // Pickup Location Section
  yPos += 25;
  pdf.setFillColor(254, 249, 195); // Yellow background
  pdf.rect(20, yPos - 5, 170, 30, 'F');
  
  pdf.setTextColor(...primaryColor);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('📍 Pickup Location', 25, yPos + 5);

  pdf.setTextColor(...textColor);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  yPos += 15;
  pdf.text('Plot No-220, Rasulgarh, Bhubaneswar', 25, yPos);
  
  yPos += 8;
  pdf.text('PIN: 751003, Odisha, India', 25, yPos);

  // Required Documents Section
  yPos += 25;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(20, yPos - 5, 170, 25, 'F');
  
  pdf.setTextColor(...primaryColor);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('📋 Required Documents', 25, yPos + 5);

  pdf.setTextColor(...textColor);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  yPos += 15;
  pdf.text('• Aadhar Card    • Driving Licence    • 4 Passport Size Photos', 25, yPos);

  // Instructions
  yPos += 15;
  pdf.setTextColor(185, 28, 28); // Red
  pdf.setFont('helvetica', 'italic');
  pdf.text('🚗 Please pick up your car at the office during working hours.', 25, yPos);

  // Footer
  yPos = 280;
  pdf.setFillColor(...primaryColor);
  pdf.rect(0, yPos, 210, 20, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Thank You for Choosing RidePe!', 25, yPos + 8);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text('📞 +91 98765 43210  |  📧 support@ridepe.com', 25, yPos + 15);

  return pdf;
};

export const downloadReceiptPDF = async (booking, car) => {
  try {
    const pdf = await generateReceiptPDF(booking, car);
    const receiptId = booking._id?.toString().slice(-8).toUpperCase() || 'RECEIPT';
    pdf.save(`RidePe_Receipt_${receiptId}.pdf`);
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};

export const generateReceiptFromElement = async (elementId, filename = 'receipt.pdf') => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      scrollX: 0,
      scrollY: 0,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
    return true;
  } catch (error) {
    console.error('Error generating PDF from element:', error);
    return false;
  }
};
