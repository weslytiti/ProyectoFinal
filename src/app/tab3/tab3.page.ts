import { Component, AfterViewInit } from '@angular/core';
import { PhotoService } from '../services/photo.service';

import * as L from 'leaflet';
import 'esri-leaflet';
import 'esri-leaflet-geocoder';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/marker-icon-2x.png',
  iconUrl: 'assets/marker-icon.png',
  shadowUrl: 'assets/marker-shadow.png',
});


@Component({
  selector: 'app-tab3',
  standalone: false,
  templateUrl: './tab3.page.html',
  styleUrls: ['./tab3.page.scss']
})
export class Tab3Page implements AfterViewInit {
  private map!: L.Map;

  constructor(public photoService: PhotoService) {}

  ngAfterViewInit() {
    this.initMap();
  }

  initMap() {
    if (this.map) this.map.remove();
    this.map = L.map('map', {
      center: [4.65, -74.05],
      zoom: 5
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.loadMarkers();
  }

  loadMarkers() {
    this.photoService.photos.forEach(photo => {
      if (photo.location.latitude && photo.location.longitude) {
        const icon = L.icon({
          iconUrl: 'https://cdn-icons-png.flaticon.com/512/2920/2920100.png',
          iconSize: [40, 40],
          iconAnchor: [20, 40]
        });

        const marker = L.marker(
          [photo.location.latitude, photo.location.longitude],
          { icon }
        ).addTo(this.map);

        marker.bindPopup(`
          <strong>${photo.city}</strong><br>
          <img src="${photo.webviewPath}" width="100" style="border-radius:8px"/>
        `);
      }
    });
  }
}
