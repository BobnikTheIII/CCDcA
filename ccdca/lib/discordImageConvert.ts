import fs from 'fs';
import path from 'path';

// ta czesc robil gepetton, nie wtracam mu sie, dziala, to jest najwazniejsze

export async function urlToBase64(url: string): Promise<string | null> {
  try {
    // SCENARIUSZ A: Link zewnętrzny (np. Unsplash)
    if (url.startsWith('http')) {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Dla uproszczenia zakładamy JPEG przy linkach zewnętrznych, 
      // choć Discord zazwyczaj radzi sobie z detekcją
      return `data:image/jpeg;base64,${buffer.toString('base64')}`;
    } 
    
    // SCENARIUSZ B: Plik lokalny (z folderu public)
    else {
      // Budujemy pełną ścieżkę do pliku na serwerze
      // process.cwd() zwraca główny katalog projektu
      const publicPath = path.join(process.cwd(), 'public', url);

      // Sprawdzamy czy plik istnieje
      if (!fs.existsSync(publicPath)) {
        console.error(`Nie znaleziono pliku lokalnego: ${publicPath}`);
        return null;
      }

      // Czytamy plik
      const fileBuffer = fs.readFileSync(publicPath);
      
      // Wykrywamy typ pliku po rozszerzeniu (prosta detekcja)
      const ext = path.extname(publicPath).toLowerCase();
      let mimeType = 'image/jpeg'; // Domyślnie jpg
      if (ext === '.png') mimeType = 'image/png';
      if (ext === '.gif') mimeType = 'image/gif';
      if (ext === '.webp') mimeType = 'image/webp';

      return `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
    }

  } catch (error) {
    console.error("Błąd konwersji zdjęcia na Base64:", error);
    return null;
  }
}