import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Geolocation } from '@capacitor/geolocation';
import { AlertController } from '@ionic/angular';
import * as L from 'leaflet';
import 'esri-leaflet';
import 'esri-leaflet-geocoder';


@Injectable({
  providedIn: 'root'
})
export class PhotoService {
  public photos: any[] = [];

  constructor(private alertCtrl: AlertController) {
    this.loadPhotos();
  }

  async takePhoto() {
    const photo = await Camera.getPhoto({
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
      quality: 90
    });

    let coords;
    try {
      const position = await Geolocation.getCurrentPosition();
      coords = position.coords;
    } catch {
      coords = await this.askManualLocation();
    }

    const city = await this.getCityName(coords.latitude, coords.longitude);
    const savedPhoto = await this.savePhoto(photo, coords, city);
    this.photos.unshift(savedPhoto);
  }

  private async askManualLocation() {
    const alert = await this.alertCtrl.create({
      header: 'Ubicación no disponible',
      message: 'Ingresa manualmente tu ubicación:',
      inputs: [
        { name: 'latitude', type: 'text', placeholder: 'Latitud' },
        { name: 'longitude', type: 'text', placeholder: 'Longitud' }
      ],
      buttons: ['Cancelar', { text: 'Guardar', role: 'confirm' }]
    });

    await alert.present();
    const { data, role } = await alert.onDidDismiss();

    if (role === 'confirm' && data?.values) {
      return { latitude: data.values.latitude, longitude: data.values.longitude };
    }
    return { latitude: 0, longitude: 0 };
  }

  private async getCityName(lat: number, lon: number): Promise<string> {
  return new Promise((resolve) => {
    try {
      const geocoder = (L as any).esri.Geocoding.reverseGeocode();
      geocoder.latlng([lat, lon]).run((error: any, result: any) => {
        if (error || !result) {
          console.error('ReverseGeocode error', error);
          resolve('Ubicación desconocida');
        } else {
          // intenta varias propiedades útiles
          const city = result?.address?.City || result?.address?.city ||
                       result?.address?.Region || result?.address?.region ||
                       result?.address?.Subregion || result?.address?.Match_addr;
          resolve(city || 'Desconocido');
        }
      });
    } catch (e) {
      console.error('Esri geocoder exception', e);
      resolve('Ubicación desconocida');
    }
  });
}
  private async savePhoto(photo: any, coords: any, city: string) {
    const base64Data = await this.readAsBase64(photo);
    const fileName = new Date().getTime() + '.jpeg';
    await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Data
    });

    const savedPhoto = {
      filepath: fileName,
      webviewPath: photo.webPath,
      location: coords,
      city
    };

    this.saveToStorage(savedPhoto);
    return savedPhoto;
  }

  private async readAsBase64(photo: any) {
    const response = await fetch(photo.webPath!);
    const blob = await response.blob();
    return await this.convertBlobToBase64(blob) as string;
  }

  private convertBlobToBase64 = (blob: Blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });

  private saveToStorage(photo?: any) {
    if (photo) this.photos.unshift(photo);
    localStorage.setItem('photos', JSON.stringify(this.photos));
  }

  private loadPhotos() {
    const photos = localStorage.getItem('photos');
    if (photos) this.photos = JSON.parse(photos);
  }

  deletePhoto(photo: any) {
    this.photos = this.photos.filter(p => p.filepath !== photo.filepath);
    localStorage.setItem('photos', JSON.stringify(this.photos));
  }
}
