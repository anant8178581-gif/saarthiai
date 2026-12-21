import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with SingleTickerProviderStateMixin {
  late final TabController _tabController;
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _otpCtrl = TextEditingController();

  bool _isSignUp = false;
  bool _otpSent = false;
  bool _loading = false;
  String _selectedRole = 'customer';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    _confirmCtrl.dispose();
    _phoneCtrl.dispose();
    _otpCtrl.dispose();
    super.dispose();
  }

  Future<void> _submitEmail() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final user = _isSignUp
          ? await app.authService.emailSignUp(
              name: _nameCtrl.text,
              email: _emailCtrl.text,
              password: _passwordCtrl.text,
              confirmPassword: _confirmCtrl.text,
              role: _selectedRole,
              preferredLanguage: app.preferredLanguage,
            )
          : await app.authService.emailSignIn(
              email: _emailCtrl.text,
              password: _passwordCtrl.text,
            );
      app.setAuthenticatedUser(user);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _sendOtp() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final res = await app.authService.sendPhoneOtp(phone: _phoneCtrl.text);
      setState(() => _otpSent = true);
      final note = res['sandboxMode'] == true
          ? 'OTP sent in Sandbox mode (check SMS gateway configuration or server logs).'
          : 'A 6-digit OTP has been sent to your mobile number.';
      if (mounted) showSaarthiSnack(context, note);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _verifyOtp() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final user = await app.authService.verifyPhoneOtp(
        phone: _phoneCtrl.text,
        otp: _otpCtrl.text,
        displayName: _nameCtrl.text,
        role: _selectedRole,
        preferredLanguage: app.preferredLanguage,
      );
      app.setAuthenticatedUser(user);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _googleSignIn() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final user = await app.authService.signInWithGoogle();
      app.setAuthenticatedUser(user);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 12),
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(14),
                    child: Image.asset(
                      'assets/images/saarthi_logo.png',
                      width: 48,
                      height: 48,
                      errorBuilder: (_, __, ___) => const CircleAvatar(
                        radius: 24,
                        backgroundColor: SaarthiColors.navy,
                        child: Icon(Icons.shield_rounded, color: SaarthiColors.emerald),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Saarthi', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
                        Text('On-Demand Pros & Civic Health', style: TextStyle(fontSize: 12.5, color: SaarthiColors.textSecondaryLight)),
                      ],
                    ),
                  ),
                  DropdownButtonHideUnderline(
                    child: DropdownButton<String>(
                      value: SaarthiConstants.languages.any((l) => l.id == app.preferredLanguage) ? app.preferredLanguage : 'English',
                      items: SaarthiConstants.languages
                          .map((l) => DropdownMenuItem(value: l.id, child: Text(l.id, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700))))
                          .toList(),
                      onChanged: (v) {
                        if (v != null) app.setLanguage(v);
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 22),
              const Text('Select your starting mode', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
              const SizedBox(height: 8),
              SegmentedButton<String>(
                segments: const [
                  ButtonSegment(value: 'customer', icon: Icon(Icons.person_rounded, size: 16), label: Text('Customer')),
                  ButtonSegment(value: 'worker', icon: Icon(Icons.engineering_rounded, size: 16), label: Text('Pro / Artisan')),
                ],
                selected: {_selectedRole},
                onSelectionChanged: (s) => setState(() => _selectedRole = s.first),
              ),
              const SizedBox(height: 18),
              Card(
                child: Column(
                  children: [
                    TabBar(
                      controller: _tabController,
                      labelColor: SaarthiColors.emeraldDark,
                      indicatorColor: SaarthiColors.emeraldDark,
                      tabs: const [
                        Tab(text: 'Phone OTP'),
                        Tab(text: 'Email / Password'),
                      ],
                    ),
                    SizedBox(
                      height: _isSignUp ? 375 : 285,
                      child: TabBarView(
                        controller: _tabController,
                        children: [
                          Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                TextField(
                                  controller: _nameCtrl,
                                  decoration: const InputDecoration(labelText: 'Full Name (for new accounts)', prefixIcon: Icon(Icons.badge_outlined)),
                                ),
                                const SizedBox(height: 12),
                                TextField(
                                  controller: _phoneCtrl,
                                  keyboardType: TextInputType.phone,
                                  decoration: const InputDecoration(labelText: 'Indian Mobile Number (+91)', prefixIcon: Icon(Icons.phone_android_rounded)),
                                ),
                                const SizedBox(height: 12),
                                if (_otpSent) ...[
                                  TextField(
                                    controller: _otpCtrl,
                                    keyboardType: TextInputType.number,
                                    maxLength: 6,
                                    decoration: const InputDecoration(labelText: '6-digit OTP', prefixIcon: Icon(Icons.password_rounded)),
                                  ),
                                  ElevatedButton(
                                    onPressed: _loading ? null : _verifyOtp,
                                    child: Text(_loading ? 'Verifying...' : 'Verify OTP & Continue'),
                                  ),
                                ] else
                                  ElevatedButton(
                                    onPressed: _loading ? null : _sendOtp,
                                    child: Text(_loading ? 'Sending...' : 'Send Verification OTP'),
                                  ),
                              ],
                            ),
                          ),
                          SingleChildScrollView(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                if (_isSignUp) ...[
                                  TextField(
                                    controller: _nameCtrl,
                                    decoration: const InputDecoration(labelText: 'Full Name', prefixIcon: Icon(Icons.person_outline)),
                                  ),
                                  const SizedBox(height: 10),
                                ],
                                TextField(
                                  controller: _emailCtrl,
                                  keyboardType: TextInputType.emailAddress,
                                  decoration: const InputDecoration(labelText: 'Email Address', prefixIcon: Icon(Icons.email_outlined)),
                                ),
                                const SizedBox(height: 10),
                                TextField(
                                  controller: _passwordCtrl,
                                  obscureText: true,
                                  decoration: const InputDecoration(labelText: 'Password', prefixIcon: Icon(Icons.lock_outline)),
                                ),
                                if (_isSignUp) ...[
                                  const SizedBox(height: 10),
                                  TextField(
                                    controller: _confirmCtrl,
                                    obscureText: true,
                                    decoration: const InputDecoration(labelText: 'Confirm Password', prefixIcon: Icon(Icons.lock_reset_rounded)),
                                  ),
                                ],
                                const SizedBox(height: 14),
                                ElevatedButton(
                                  onPressed: _loading ? null : _submitEmail,
                                  child: Text(_loading ? 'Please wait...' : (_isSignUp ? 'Create Saarthi Account' : 'Sign In')),
                                ),
                                TextButton(
                                  onPressed: () => setState(() => _isSignUp = !_isSignUp),
                                  child: Text(_isSignUp ? 'Already have an account? Sign In' : 'New to Saarthi? Create Account'),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),
              OutlinedButton.icon(
                onPressed: _loading ? null : _googleSignIn,
                icon: const Icon(Icons.g_mobiledata_rounded, size: 28),
                label: const Text('Continue with Gmail / Google'),
              ),
              const SizedBox(height: 14),
              const Text(
                'Sessions are stored securely in Android Keystore. Server-side verification protects all accounts.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 11.5, color: SaarthiColors.textSecondaryLight),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
