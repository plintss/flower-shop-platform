import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'

export default function HomeScreen() {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>Цветочный магазин</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  text: { fontSize: 22, fontWeight: '700', color: colors.text },
})