import { Crosshair, ExternalLink, MapPinned } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function MapPreview({
  latitude,
  longitude,
}: {
  latitude: number | null;
  longitude: number | null;
}) {
  const hasLocation = latitude != null && longitude != null;
  const mapsUrl = hasLocation
    ? `https://www.google.com/maps?q=${latitude},${longitude}`
    : "https://www.google.com/maps";

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="rural-grid relative flex h-56 items-center justify-center bg-secondary/60">
          <div className="absolute inset-6 rounded-md border border-dashed border-primary/35" />
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="flex size-12 items-center justify-center rounded-md bg-primary text-primary-foreground">
              {hasLocation ? <MapPinned className="size-6" /> : <Crosshair className="size-6" />}
            </span>
            <div>
              <p className="font-medium">
                {hasLocation ? "GPS location captured" : "Location not captured"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {hasLocation
                  ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                  : "Use the capture button to store exact coordinates."}
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <a href={mapsUrl} rel="noreferrer" target="_blank">
                <ExternalLink className="size-4" />
                Open map
              </a>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
