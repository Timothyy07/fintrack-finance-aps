import { Head } from '@inertiajs/react';
import { SettingsPage } from '@/features/settings-page';
import type { AppSettings } from '@/types/finance';

type Props = { settings: AppSettings };

export default function Index(props: Props) {
  return <><Head title="Pengaturan" /><SettingsPage {...props} /></>;
}
