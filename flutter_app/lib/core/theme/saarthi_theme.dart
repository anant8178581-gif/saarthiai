import 'package:flutter/material.dart';

/// Saarthi brand palette matching the existing web platform (`#0F172A` navy slate,
/// emerald-500 `#10B981` primary action, amber `#F59E0B` artisan/highlight, rose `#E11D48` SOS).
class SaarthiColors {
  SaarthiColors._();

  static const Color navy = Color(0xFF0F172A);
  static const Color navyElevated = Color(0xFF1E293B);
  static const Color emerald = Color(0xFF10B981);
  static const Color emeraldDark = Color(0xFF059669);
  static const Color amber = Color(0xFFF59E0B);
  static const Color saffron = Color(0xFFD97706);
  static const Color sky = Color(0xFF0EA5E9);
  static const Color indigo = Color(0xFF4F46E5);
  static const Color rose = Color(0xFFE11D48);
  static const Color surfaceLight = Color(0xFFF8FAFC);
  static const Color cardLight = Color(0xFFFFFFFF);
  static const Color borderLight = Color(0xFFE2E8F0);
  static const Color textPrimaryLight = Color(0xFF0F172A);
  static const Color textSecondaryLight = Color(0xFF475569);
  static const Color surfaceDark = Color(0xFF020617);
  static const Color cardDark = Color(0xFF0F172A);
  static const Color borderDark = Color(0xFF1E293B);
  static const Color textPrimaryDark = Color(0xFFF8FAFC);
  static const Color textSecondaryDark = Color(0xFF94A3B8);
}

class SaarthiTheme {
  SaarthiTheme._();

  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(
      seedColor: SaarthiColors.emerald,
      brightness: Brightness.light,
      primary: SaarthiColors.emeraldDark,
      secondary: SaarthiColors.navy,
      tertiary: SaarthiColors.amber,
      error: SaarthiColors.rose,
      surface: SaarthiColors.cardLight,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: SaarthiColors.surfaceLight,
      appBarTheme: const AppBarTheme(
        backgroundColor: SaarthiColors.cardLight,
        foregroundColor: SaarthiColors.textPrimaryLight,
        elevation: 0,
        scrolledUnderElevation: 0.5,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w800,
          color: SaarthiColors.textPrimaryLight,
          letterSpacing: -0.3,
        ),
      ),
      cardTheme: CardTheme(
        color: SaarthiColors.cardLight,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: SaarthiColors.borderLight),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: SaarthiColors.borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: SaarthiColors.borderLight),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: SaarthiColors.emeraldDark, width: 1.6),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: SaarthiColors.emeraldDark,
          foregroundColor: Colors.white,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: SaarthiColors.navy,
          side: const BorderSide(color: SaarthiColors.borderLight),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: Colors.white,
        indicatorColor: SaarthiColors.emerald.withOpacity(0.16),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 11,
            fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
            color: selected ? SaarthiColors.emeraldDark : SaarthiColors.textSecondaryLight,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? SaarthiColors.emeraldDark : SaarthiColors.textSecondaryLight,
          );
        }),
      ),
    );
  }

  static ThemeData dark() {
    final scheme = ColorScheme.fromSeed(
      seedColor: SaarthiColors.emerald,
      brightness: Brightness.dark,
      primary: SaarthiColors.emerald,
      secondary: SaarthiColors.sky,
      tertiary: SaarthiColors.amber,
      error: SaarthiColors.rose,
      surface: SaarthiColors.cardDark,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: SaarthiColors.surfaceDark,
      appBarTheme: const AppBarTheme(
        backgroundColor: SaarthiColors.cardDark,
        foregroundColor: SaarthiColors.textPrimaryDark,
        elevation: 0,
        scrolledUnderElevation: 0.5,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w800,
          color: SaarthiColors.textPrimaryDark,
          letterSpacing: -0.3,
        ),
      ),
      cardTheme: CardTheme(
        color: SaarthiColors.cardDark,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: SaarthiColors.borderDark),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: SaarthiColors.navyElevated,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: SaarthiColors.borderDark),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: SaarthiColors.borderDark),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: SaarthiColors.emerald, width: 1.6),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: SaarthiColors.emerald,
          foregroundColor: SaarthiColors.navy,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: SaarthiColors.cardDark,
        indicatorColor: SaarthiColors.emerald.withOpacity(0.22),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 11,
            fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
            color: selected ? SaarthiColors.emerald : SaarthiColors.textSecondaryDark,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? SaarthiColors.emerald : SaarthiColors.textSecondaryDark,
          );
        }),
      ),
    );
  }
}
