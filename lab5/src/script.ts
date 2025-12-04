const msg: string = "Hello!"; 
alert(msg); 

interface Styles {
    [key: string]: string; 
  }
  
  const styles: Styles = {
    'style-1': 'style-1.css',
    'style-2': 'style-2.css',
    'style-3': 'style-3.css',
  };
  
  let currentStyle: string = 'style-1';
  
  function changeStyle(styleName: string) {
    if (styles[styleName]) {
      const styleLink = document.getElementById('current-style') as HTMLLinkElement;

      styleLink.href = styles[styleName];

      currentStyle = styleName;
    }
  }

  function generateStyleLinks() {
    const styleSwitcher = document.querySelector('.style-switcher') as HTMLElement;
  
    for (const styleName in styles) {
      if (styles.hasOwnProperty(styleName)) {
        const link = document.createElement('a');
        link.href = '#';
        link.innerText = `Styl ${styleName.charAt(styleName.length - 1)}`; 
        link.addEventListener('click', (e) => {
          e.preventDefault(); 
          changeStyle(styleName); 
        });
        styleSwitcher.appendChild(link); 
        styleSwitcher.appendChild(document.createTextNode(' | ')); 
      }
    }
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    generateStyleLinks();
  });
  
  