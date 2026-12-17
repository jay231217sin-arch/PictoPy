import albumsReducer, {
  addAlbum,
  addImageToAlbum,
  clearAlbumImages,
  clearAlbums,
  removeAlbum,
  removeImageFromAlbumState,
  setAlbumImages,
  setAlbums,
  setSelectedAlbum,
  updateAlbumInList,
} from '../albumsSlice';
import type { Album } from '@/types/Album';
import type { Image } from '@/types/Media';

const makeAlbum = (overrides: Partial<Album> = {}): Album => ({
  id: 'album-1',
  name: 'Trip',
  description: '',
  is_locked: false,
  image_count: 1,
  created_at: null,
  updated_at: null,
  ...overrides,
});

const makeImage = (id: string): Image => ({
  id,
  path: `/photos/${id}.jpg`,
  thumbnailPath: `/thumbs/${id}.jpg`,
  folder_id: 'folder-1',
  isTagged: false,
});

const initialState = albumsReducer(undefined, { type: '@@INIT' });

describe('albumsSlice', () => {
  describe('updateAlbumInList', () => {
    it('updates both albums list and selectedAlbum when the open album is edited', () => {
      const album1 = makeAlbum({ id: 'a1', name: 'Old Name' });
      const album2 = makeAlbum({ id: 'a2', name: 'Other' });
      let state = albumsReducer(initialState, setAlbums([album1, album2]));
      state = albumsReducer(state, setSelectedAlbum(album1));

      const updated = makeAlbum({
        id: 'a1',
        name: 'New Name',
        cover_image_path: '/covers/new.jpg',
      });
      state = albumsReducer(state, updateAlbumInList(updated));

      expect(state.albums[0]).toEqual(updated);
      expect(state.selectedAlbum).toEqual(updated);
    });

    it('keeps selectedAlbum unchanged when a different album is edited', () => {
      const album1 = makeAlbum({ id: 'a1', name: 'Open Album' });
      const album2 = makeAlbum({ id: 'a2', name: 'Second' });
      let state = albumsReducer(initialState, setAlbums([album1, album2]));
      state = albumsReducer(state, setSelectedAlbum(album1));

      const updated2 = makeAlbum({ id: 'a2', name: 'Renamed Second' });
      state = albumsReducer(state, updateAlbumInList(updated2));

      expect(state.albums[1]).toEqual(updated2);
      expect(state.selectedAlbum).toEqual(album1);
    });
  });

  describe('setSelectedAlbum', () => {
    it('clears stale albumImages when switching to a different album', () => {
      const album1 = makeAlbum({ id: 'a1' });
      const album2 = makeAlbum({ id: 'a2' });
      let state = albumsReducer(initialState, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([makeImage('img-1')]));

      state = albumsReducer(state, setSelectedAlbum(album2));

      expect(state.selectedAlbum).toEqual(album2);
      expect(state.albumImages).toEqual([]);
    });

    it('clears albumImages when selectedAlbum is reset to null', () => {
      const album1 = makeAlbum({ id: 'a1' });
      let state = albumsReducer(initialState, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([makeImage('img-1')]));

      state = albumsReducer(state, setSelectedAlbum(null));

      expect(state.selectedAlbum).toBeNull();
      expect(state.albumImages).toEqual([]);
    });

    it('preserves albumImages when refreshing the same album', () => {
      const album1 = makeAlbum({ id: 'a1', name: 'Initial' });
      const img1 = makeImage('img-1');
      let state = albumsReducer(initialState, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([img1]));

      const refreshed = makeAlbum({ id: 'a1', name: 'Refreshed' });
      state = albumsReducer(state, setSelectedAlbum(refreshed));

      expect(state.selectedAlbum).toEqual(refreshed);
      expect(state.albumImages).toEqual([img1]);
    });
  });

  describe('addImageToAlbum and removeImageFromAlbumState', () => {
    it('updates image_count in both selectedAlbum and albums list on add', () => {
      const album1 = makeAlbum({ id: 'a1', image_count: 0 });
      let state = albumsReducer(initialState, setAlbums([album1]));
      state = albumsReducer(state, setSelectedAlbum(album1));

      const img1 = makeImage('img-1');
      state = albumsReducer(state, addImageToAlbum(img1));

      expect(state.albumImages).toEqual([img1]);
      expect(state.selectedAlbum?.image_count).toBe(1);
      expect(state.albums[0].image_count).toBe(1);
    });

    it('ignores duplicate image additions without inflating image_count', () => {
      const album1 = makeAlbum({ id: 'a1', image_count: 1 });
      const img1 = makeImage('img-1');
      let state = albumsReducer(initialState, setAlbums([album1]));
      state = albumsReducer(state, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([img1]));

      state = albumsReducer(state, addImageToAlbum(img1));

      expect(state.albumImages).toEqual([img1]);
      expect(state.selectedAlbum?.image_count).toBe(1);
      expect(state.albums[0].image_count).toBe(1);
    });

    it('updates image_count in both selectedAlbum and albums list on remove', () => {
      const album1 = makeAlbum({ id: 'a1', image_count: 2 });
      const img1 = makeImage('img-1');
      const img2 = makeImage('img-2');
      let state = albumsReducer(initialState, setAlbums([album1]));
      state = albumsReducer(state, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([img1, img2]));

      state = albumsReducer(state, removeImageFromAlbumState('img-1'));

      expect(state.albumImages).toEqual([img2]);
      expect(state.selectedAlbum?.image_count).toBe(1);
      expect(state.albums[0].image_count).toBe(1);
    });

    it('is a no-op when removing an image that is not in albumImages', () => {
      const album1 = makeAlbum({ id: 'a1', image_count: 1 });
      const img1 = makeImage('img-1');
      let state = albumsReducer(initialState, setAlbums([album1]));
      state = albumsReducer(state, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([img1]));

      state = albumsReducer(state, removeImageFromAlbumState('missing'));

      expect(state.albumImages).toEqual([img1]);
      expect(state.selectedAlbum?.image_count).toBe(1);
      expect(state.albums[0].image_count).toBe(1);
    });
  });

  describe('addAlbum, removeAlbum, clearAlbumImages, clearAlbums', () => {
    it('adds, clears, and removes albums cleanly', () => {
      const album1 = makeAlbum({ id: 'a1' });
      let state = albumsReducer(initialState, addAlbum(album1));
      state = albumsReducer(state, setSelectedAlbum(album1));
      state = albumsReducer(state, setAlbumImages([makeImage('img-1')]));

      state = albumsReducer(state, clearAlbumImages());
      expect(state.albumImages).toEqual([]);

      state = albumsReducer(state, removeAlbum('a1'));
      expect(state.albums).toEqual([]);
      expect(state.selectedAlbum).toBeNull();

      state = albumsReducer(state, addAlbum(album1));
      state = albumsReducer(state, clearAlbums());
      expect(state).toEqual(initialState);
    });
  });
});
