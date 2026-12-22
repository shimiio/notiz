import { PhoneSetup, type Permissions } from '../components/PhoneSetup';
import { PrimaryButton } from '../components/ui';
import { t } from '../i18n';

interface Props {
  permissions: Permissions;
  onPermissions: () => void;
  onReady: () => void;
}

export function FirstRun({ permissions, onPermissions, onReady }: Props) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-[calc(env(safe-area-inset-top)+40px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <h1 className="text-2xl font-extrabold">{t.setupTitle}</h1>
      <p className="text-soft">{t.setupWhy}</p>
      <PhoneSetup permissions={permissions} onChanged={onPermissions} />
      <div className="mt-auto">
        <PrimaryButton onClick={onReady}>{t.ready}</PrimaryButton>
      </div>
    </main>
  );
}
