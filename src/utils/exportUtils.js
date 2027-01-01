const quote = value => `"${String(value).replaceAll('"', '""')}"`;

/**
 * Exporta los datos de los tabs a un archivo CSV
 * @param {Array} tabs - Lista de tabs a exportar
 * @param {Array} categories - Lista de categorías
 */
export const exportToCSV = (tabs, categories) => {
  // Crear el contenido CSV
  const headers = ['Categoría', 'Título', 'URL', 'Fecha de creación'];
  
  // Mapear los datos a filas de CSV
  const rows = [];
  
  // Si no hay categorías, exportar como lista plana
  if (!categories || categories.length === 0) {
    tabs.forEach(tab => {
      rows.push([
        `"${tab.category || 'Sin categoría'}"`,
        quote(tab.title),
        quote(tab.url),
        `"${new Date(tab.createdAt || Date.now()).toISOString()}"`
      ]);
    });
  } else {
    // Agrupar por categoría
    categories.forEach(category => {
      const categoryTabs = tabs.filter(tab => tab.category === category);
      
      if (categoryTabs.length > 0) {
        // Agregar fila de categoría
        rows.push([`"=== ${category} ==="`, '', '', '']);
        
        // Agregar tabs de esta categoría
        categoryTabs.forEach(tab => {
          rows.push([
            '', // Categoría vacía ya que está agrupada
            quote(tab.title),
            quote(tab.url),
            `"${new Date(tab.createdAt || Date.now()).toISOString()}"`
          ]);
        });
        
        // Agregar línea en blanco entre categorías
        rows.push(['', '', '', '']);
      }
    });
    
    // Agregar tabs sin categoría al final si existen
    const uncategorizedTabs = tabs.filter(tab => !tab.category || tab.category === '');
    if (uncategorizedTabs.length > 0) {
      rows.push(['"=== Sin categoría ==="', '', '', '']);
      uncategorizedTabs.forEach(tab => {
        rows.push([
          '',
          quote(tab.title),
          quote(tab.url),
          `"${new Date(tab.createdAt || Date.now()).toISOString()}"`
        ]);
      });
    }
  }
  
  // Crear el contenido final del CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  // Crear un blob con el contenido
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  // Crear un enlace temporal y hacer clic en él para descargar
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `klips_export_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const buildExport = (tabs, categories, positions = {}, colors = {}) => {
  // Estructura de datos para el JSON
  const exportData = {
    meta: {
      exportDate: new Date().toISOString(),
      totalTabs: tabs.length,
      totalCategories: categories.length
    },
    categories: {},
    positions,
    colors
  };
  
  // Agrupar por categoría
  categories.forEach(category => {
    exportData.categories[category] = tabs
      .filter(tab => tab.category === category)
      .map(({ title, url, createdAt }) => ({ title, url, createdAt: new Date(createdAt).toISOString() }));
  });

  return exportData;
};

/**
 * Exporta los datos de los tabs a un archivo JSON
 * @param {Array} tabs - Lista de tabs a exportar
 * @param {Array} categories - Lista de categorías
 */
export const exportToJSON = (tabs, categories, positions, colors) => {
  const exportData = buildExport(tabs, categories, positions, colors);
  
  // Crear un blob con el contenido JSON
  const jsonContent = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  // Crear un enlace temporal y hacer clic en él para descargar
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `klips_export_${new Date().toISOString().split('T')[0]}.json`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
