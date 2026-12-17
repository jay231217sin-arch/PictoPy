import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Album } from '@/types/Album';
import { Image } from '@/types/Media';

interface AlbumsState {
  albums: Album[];
  selectedAlbum: Album | null;
  albumImages: Image[];
}

const initialState: AlbumsState = {
  albums: [],
  selectedAlbum: null,
  albumImages: [],
};

const adjustSelectedAlbumImageCount = (state: AlbumsState, delta: 1 | -1) => {
  if (!state.selectedAlbum) return;

  const nextCount = Math.max(0, state.selectedAlbum.image_count + delta);
  state.selectedAlbum.image_count = nextCount;

  const listAlbum = state.albums.find(
    (album) => album.id === state.selectedAlbum?.id,
  );
  if (listAlbum) {
    listAlbum.image_count = Math.max(0, listAlbum.image_count + delta);
  }
};

const albumsSlice = createSlice({
  name: 'albums',
  initialState,
  reducers: {
    setAlbums(state, action: PayloadAction<Album[]>) {
      state.albums = action.payload;
    },

    addAlbum(state, action: PayloadAction<Album>) {
      state.albums.push(action.payload);
    },

    updateAlbumInList(state, action: PayloadAction<Album>) {
      const index = state.albums.findIndex(
        (album) => album.id === action.payload.id,
      );
      if (index !== -1) {
        state.albums[index] = action.payload;
      }
      if (state.selectedAlbum?.id === action.payload.id) {
        state.selectedAlbum = action.payload;
      }
    },

    removeAlbum(state, action: PayloadAction<string>) {
      state.albums = state.albums.filter(
        (album) => album.id !== action.payload,
      );
      if (state.selectedAlbum?.id === action.payload) {
        state.selectedAlbum = null;
        state.albumImages = [];
      }
    },

    setSelectedAlbum(state, action: PayloadAction<Album | null>) {
      // Clear previous album's photos when deselecting or switching albums,
      // while keeping images if the same album reloads or images arrived first.
      if (
        action.payload === null ||
        (state.selectedAlbum !== null &&
          state.selectedAlbum.id !== action.payload.id)
      ) {
        state.albumImages = [];
      }
      state.selectedAlbum = action.payload;
    },

    setAlbumImages(state, action: PayloadAction<Image[]>) {
      state.albumImages = action.payload;
    },

    addImageToAlbum(state, action: PayloadAction<Image>) {
      if (state.albumImages.some((image) => image.id === action.payload.id)) {
        return;
      }
      state.albumImages.push(action.payload);
      adjustSelectedAlbumImageCount(state, 1);
    },

    removeImageFromAlbumState(state, action: PayloadAction<string>) {
      const nextImages = state.albumImages.filter(
        (image) => image.id !== action.payload,
      );
      if (nextImages.length === state.albumImages.length) {
        return;
      }
      state.albumImages = nextImages;
      adjustSelectedAlbumImageCount(state, -1);
    },

    clearAlbumImages(state) {
      state.albumImages = [];
    },

    clearAlbums(state) {
      state.albums = [];
      state.selectedAlbum = null;
      state.albumImages = [];
    },
  },
});

export const {
  setAlbums,
  addAlbum,
  updateAlbumInList,
  removeAlbum,
  setSelectedAlbum,
  setAlbumImages,
  addImageToAlbum,
  removeImageFromAlbumState,
  clearAlbumImages,
  clearAlbums,
} = albumsSlice.actions;

export default albumsSlice.reducer;
