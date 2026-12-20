import { useHeaderHeight } from 'expo-router/react-navigation'
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native'
import { colors } from '../theme.js'

function FormScreen({ children }) {
  const headerHeight = useHeaderHeight()
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={styles.flex}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1 },
  content: { padding: 16, gap: 14 },
})

export default FormScreen