export type ConfirmRequest = {
  title: string;
  message: string;
  confirmLabel: string;
  resolve: (confirmed: boolean) => void;
};

let showConfirm: ((request: ConfirmRequest) => void) | null = null;

export function registerConfirmHandler(
  handler: ((request: ConfirmRequest) => void) | null
) {
  showConfirm = handler;
}

export function confirmAction(
  title: string,
  message: string,
  confirmLabel = 'Delete'
): Promise<boolean> {
  return new Promise((resolve) => {
    if (!showConfirm) {
      resolve(false);
      return;
    }

    showConfirm({ title, message, confirmLabel, resolve });
  });
}
