import { Image, type ImageStyle } from 'expo-image';
import type { StyleProp } from 'react-native';

import type { RemoteImage } from '@/data/models';
import { useTheme } from '@/theme';

export interface DealImageProps {
  image: RemoteImage;
  style: StyleProp<ImageStyle>;
  /** Pass the item id inside recycled lists so old images don't flash. */
  recyclingKey?: string;
  priority?: 'low' | 'normal' | 'high';
}

/** Remote photo with a blurhash placeholder and a short cross-fade. Decorative. */
export function DealImage({ image, style, recyclingKey, priority = 'normal' }: DealImageProps) {
  const { colors, motion } = useTheme();
  return (
    <Image
      source={image.uri}
      placeholder={{ blurhash: image.blurhash }}
      contentFit="cover"
      transition={motion.duration.normal}
      cachePolicy="memory-disk"
      recyclingKey={recyclingKey}
      priority={priority}
      style={[{ backgroundColor: colors.skeleton }, style]}
      accessible={false}
    />
  );
}
