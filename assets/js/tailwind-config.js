// Shared Tailwind CSS configuration for HANSAI Logistics & Trucking
window.tailwind = window.tailwind || {};
window.tailwind.config = {
  theme: {
    extend: {
      colors: {
        hansai: {
          navy: '#0B2342',
          'navy-dark': '#07182E',
          blue: '#155AA8',
          bright: '#2489D8',
          light: '#F4F6F9',
          border: '#DCE3EC',
          ink: '#132238',
          muted: '#52637A'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        corporate: '0 8px 30px rgba(11, 35, 66, 0.08)',
        'corporate-lg': '0 18px 45px rgba(11, 35, 66, 0.14)'
      }
    }
  }
};
