import { Component } from '@angular/core';
import { PhotoService } from '../services/photo.service';

@Component({
  selector: 'app-tab1',
  standalone: false,
  templateUrl: './tab1.page.html',
  styleUrls: ['./tab1.page.scss']
})
export class Tab1Page {
  searchText = '';

  constructor(public photoService: PhotoService) {}

  takePhoto() {
    this.photoService.takePhoto();
  }

  deletePhoto(photo: any) {
    this.photoService.deletePhoto(photo);
  }

  filteredPhotos() {
    if (!this.searchText) return this.photoService.photos;
    return this.photoService.photos.filter(p =>
      p.city.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }
}
