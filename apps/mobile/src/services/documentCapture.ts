import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

export interface SelectedUploadAsset {
  uri: string;
  mimeType: string;
  name: string;
}

/**
 * Secure camera capture abstraction for future medical record / ID upload.
 * Does not persist unencrypted files beyond the active upload session.
 */
export async function captureDocumentWithCamera(): Promise<SelectedUploadAsset | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    allowsEditing: false,
  });

  if (result.canceled || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
    name: asset.fileName ?? 'captured-document.jpg',
  };
}

export async function pickMedicalDocument(): Promise<SelectedUploadAsset | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: false,
  });

  if (result.canceled || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'application/octet-stream',
    name: asset.name,
  };
}
