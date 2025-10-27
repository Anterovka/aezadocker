declare global {
  interface Window {
    Konva?: any;
  }
}

if (typeof window !== 'undefined') {

  if (window.Konva && window.Konva._instances && window.Konva._instances.length > 1) {
    console.warn('Обнаружено несколько экземпляров Konva. Очищаем старые экземпляры...');

const instances = window.Konva._instances;
    if (instances.length > 1) {

      for (let i = 0; i < instances.length - 1; i++) {
        if (instances[i] && instances[i].destroy) {
          instances[i].destroy();
        }
      }

      window.Konva._instances = [instances[instances.length - 1]];
    }
  }
}

export {};
