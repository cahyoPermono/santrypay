import { useEffect, useState, useRef } from 'react';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, Loader2, CheckCircle } from 'lucide-react';

export default function Pairing() {
  const [scannedUid, setScannedUid] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Start polling
    intervalRef.current = setInterval(async () => {
      try {
        const res = await api.get('/cards/latest-tap');
        if (res.data.uid) {
          setScannedUid(res.data.uid);
        }
      } catch (err) {
        console.error(err);
      }
    }, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Card Pairing Mode</h2>
        <p className="text-muted-foreground">Tap a card on the POS terminal to see it here.</p>
      </div>

      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-6 w-6" />
            Status
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-10 space-y-6">
          {scannedUid ? (
            <>
              <CheckCircle className="h-16 w-16 text-green-500 animate-bounce" />
              <div className="text-center">
                <p className="text-sm font-medium text-muted-foreground">Card Detected</p>
                <p className="text-4xl font-mono font-bold tracking-wider text-primary mt-2">
                  {scannedUid}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">Copy this UID to assign to a student.</p>
            </>
          ) : (
            <>
              <Loader2 className="h-16 w-16 animate-spin text-muted-foreground" />
              <p className="text-lg font-medium text-muted-foreground">Waiting for tap...</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
