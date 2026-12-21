import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  Future<void> _requestAccountDeletion(BuildContext context) async {
    final app = context.read<SaarthiAppState>();
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Request Data Deletion?'),
        content: const Text('This logs a verified account/data deletion request on the Saarthi server.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: SaarthiColors.rose),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Submit Request'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    try {
      await app.api.postJson('/api/auth/delete-account-request', body: {'reason': 'User requested from mobile app'});
      if (context.mounted) showSaarthiSnack(context, 'Data deletion request logged.');
    } catch (e) {
      if (context.mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();
    final user = app.currentUser;

    return Scaffold(
      appBar: AppBar(title: const Text('Account & Preferences')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: ListTile(
              leading: const CircleAvatar(
                backgroundColor: SaarthiColors.navy,
                child: Icon(Icons.person_rounded, color: SaarthiColors.emerald),
              ),
              title: Text(user?.displayName ?? 'Saarthi Member', style: const TextStyle(fontWeight: FontWeight.w800)),
              subtitle: Text('${user?.email.isNotEmpty == true ? user!.email : user?.phone ?? ""}\nRole: ${app.activeRole.toUpperCase()}'),
              isThreeLine: true,
            ),
          ),
          const SizedBox(height: 14),
          Card(
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.swap_horiz_rounded),
                  title: const Text('Active Workspace Mode'),
                  subtitle: Text(app.isWorkerMode ? 'Worker / Artisan (0% commission)' : 'Customer Household'),
                  trailing: Switch(value: app.isWorkerMode, onChanged: (_) => app.toggleRoleMode()),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.translate_rounded),
                  title: const Text('Preferred Language'),
                  trailing: DropdownButtonHideUnderline(
                    child: DropdownButton<String>(
                      value: SaarthiConstants.languages.any((l) => l.id == app.preferredLanguage) ? app.preferredLanguage : 'English',
                      items: SaarthiConstants.languages
                          .map((l) => DropdownMenuItem(value: l.id, child: Text(l.id)))
                          .toList(),
                      onChanged: (v) {
                        if (v != null) app.setLanguage(v);
                      },
                    ),
                  ),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.dark_mode_outlined),
                  title: const Text('Theme'),
                  trailing: DropdownButtonHideUnderline(
                    child: DropdownButton<ThemeMode>(
                      value: app.themeMode,
                      items: const [
                        DropdownMenuItem(value: ThemeMode.system, child: Text('System')),
                        DropdownMenuItem(value: ThemeMode.light, child: Text('Light')),
                        DropdownMenuItem(value: ThemeMode.dark, child: Text('Dark')),
                      ],
                      onChanged: (v) {
                        if (v != null) app.setThemeMode(v);
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Card(
            child: ListTile(
              leading: const Icon(Icons.dns_rounded),
              title: const Text('Connected Backend'),
              subtitle: Text(AppConfig.normalizedBaseUrl, maxLines: 2, overflow: TextOverflow.ellipsis),
            ),
          ),
          const SizedBox(height: 14),
          OutlinedButton.icon(
            onPressed: () => _requestAccountDeletion(context),
            icon: const Icon(Icons.delete_outline_rounded, color: SaarthiColors.rose),
            label: const Text('Request Account / Data Deletion', style: TextStyle(color: SaarthiColors.rose)),
          ),
          const SizedBox(height: 10),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(backgroundColor: SaarthiColors.navy, foregroundColor: Colors.white),
            onPressed: () async {
              await app.logout();
              if (context.mounted) Navigator.popUntil(context, (r) => r.isFirst);
            },
            icon: const Icon(Icons.logout_rounded),
            label: const Text('Sign Out Securely'),
          ),
        ],
      ),
    );
  }
}
