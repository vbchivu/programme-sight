import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { useState } from "react";

export default function WebPageFrame({ url, title = "Web Page" }: { url: string; title?: string }) {
    const [iframeError, setIframeError] = useState(false);

    return (
        <Card className="h-[420px] flex flex-col">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>{title}</CardTitle>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                        Open in new tab <ExternalLink className="h-3 w-3" />
                    </a>
                </div>
                <div className="text-sm text-muted-foreground truncate">{url}</div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
                {!iframeError ? (
                    <iframe src={url} className="w-full h-full border-0" title={title} onError={() => setIframeError(true)} />
                ) : (
                    <div className="h-full flex items-center justify-center bg-muted text-muted-foreground">
                        <div className="text-center space-y-2">
                            <p>Unable to display page</p>
                            <Button variant="outline" onClick={() => window.open(url, "_blank")}>
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Open in New Tab
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
