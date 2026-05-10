import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  scrollable?: boolean;
}

export function BottomSheetModal({ visible, onClose, title, children, showCloseButton = true, scrollable = true }: Props) {
  const colors = useColors();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable style={styles.overlay} onPress={onClose}>
          <Pressable style={[styles.sheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            {/* Drag handle */}
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>{title}</Text>
              {showCloseButton && (
                <Pressable onPress={onClose} hitSlop={20} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
                  <Ionicons name="close" size={18} color={colors.foreground} />
                </Pressable>
              )}
            </View>
            {/* Content */}
            {scrollable ? (
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 16 }}>
                {children}
              </ScrollView>
            ) : (
              <View style={{ paddingBottom: 16 }}>{children}</View>
            )}
            {/* Bottom close bar — always accessible even on small screens */}
            <Pressable onPress={onClose} style={[styles.bottomBar, { borderTopColor: colors.border }]}>
              <View style={[styles.bottomCloseBtn, { backgroundColor: colors.muted }]}>
                <Text style={[styles.bottomCloseText, { color: colors.mutedForeground }]}>Close</Text>
              </View>
            </Pressable>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingHorizontal: 20, maxHeight: "92%" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14, paddingTop: 4 },
  title: { fontSize: 19, fontFamily: "Inter_700Bold", flex: 1, marginRight: 10 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  bottomBar: { borderTopWidth: 1, paddingTop: 12, paddingBottom: Platform.OS === "ios" ? 30 : 16, marginTop: 8 },
  bottomCloseBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  bottomCloseText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
