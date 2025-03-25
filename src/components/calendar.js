import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './calendar.css'; // Import the CSS file

const RoyalBlueCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Generate days in the current month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = [];
    
    // Add padding for days before the first day of the month
    const startingDayOfWeek = firstDay.getDay();
    for (let i = 0; i < startingDayOfWeek; i++) {
      daysInMonth.push(null);
    }
    
    // Add actual days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      daysInMonth.push(new Date(year, month, day));
    }
    
    return daysInMonth;
  };
  
  // Navigate to previous month
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  
  // Navigate to next month
  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  // Format month and year
  const formatMonthYear = (date) => {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };
  
  // Days of the week
  const daysOfWeek = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  
  // Get days for current month
  const days = getDaysInMonth(currentDate);
  
  return (
    <div className="royal-blue-calendar">
      {/* Month Navigation */}
      <div className="calendar-navigation">
        <button 
          onClick={goToPreviousMonth} 
          className="nav-buttonca"
        >
          <ChevronLeft />
        </button>
        <h2 className="calendar-month-year">
          {formatMonthYear(currentDate)}
        </h2>
        <button 
          onClick={goToNextMonth} 
          className="nav-button"
        >
          <ChevronRight />
        </button>
      </div>
      
      {/* Days of the Week */}
      <div className="days-of-week">
        {daysOfWeek.map((day) => (
          <div key={day} className="day-name">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Days */}
      <div className="calendar-days">
        {days.map((day, index) => (
          <div 
            key={index} 
            className={`
              calendar-day 
              ${day ? 'active-day' : 'inactive-day'} 
              ${day && day.toDateString() === new Date().toDateString() 
                ? 'today' 
                : ''}
            `}
          >
            {day ? day.getDate() : ''}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoyalBlueCalendar;