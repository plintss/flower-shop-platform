import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import { colors } from '../theme.js'

function ProductImage({ uri, size }) {
  const box = { width: size, height: size }
  if (!uri) {
    return (
      <View style={[styles.placeholder, box]}>
        <Ionicons name="cube-outline" size={size * 0.4} color={colors.muted} />
      </View>
    )
  }
  return <Image source={uri} style={[styles.image, box]} contentFit="cover" transition={200} />
}

const styles = StyleSheet.create({
  image: { borderRadius: 10, backgroundColor: colors.background },
  placeholder: {
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default ProductImage