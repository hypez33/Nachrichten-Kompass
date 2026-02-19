"use client";

import { Scale } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function LegalDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Rechtlicher Hinweis <Scale className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rechtlicher Hinweis</DialogTitle>
          <DialogDescription>
            Diese Website zeigt nur Metadaten aus RSS/Atom-Feeds (Titel, Teaser,
            Zeit, Quelle, Bild-URL falls vorhanden) und verweist auf den
            Originalartikel. Es wird kein vollständiger Artikeltext gespeichert
            oder dargestellt.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
