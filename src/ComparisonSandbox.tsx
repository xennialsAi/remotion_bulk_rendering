import React from 'react';
import { Card, RemotionVideo } from './App';
import { Player } from "@remotion/player";

interface ComparisonSandboxProps {
  assetA?: any;
  assetB?: any;
}

export const ComparisonSandbox: React.FC<ComparisonSandboxProps> = ({ assetA, assetB }) => {
  const renderAsset = (asset: any) => {
    if (!asset) {
      return (
        <div className="flex items-center justify-center h-full text-zinc-700 font-mono text-xs italic">
          No Asset Selected
        </div>
      );
    }

    // Determine if it's an image based on path or type
    const isImage = asset.path?.match(/\.(png|jpg|jpeg|webp|gif)$/i) || asset.type === 'image';
    const url = asset.path || asset.url;

    if (!url) {
      return (
        <div className="flex items-center justify-center h-full text-zinc-500 font-mono text-xs">
          [Invalid Asset Data for {asset.name || "Unknown"}]
        </div>
      );
    }

    return (
      <Player
        component={RemotionVideo}
        inputProps={{ src: url, isImage: !!isImage }}
        durationInFrames={isImage ? 30 : 300}
        compositionWidth={1920}
        compositionHeight={1080}
        fps={30}
        style={{
          width: "100%",
          height: "100%",
        }}
        controls={true}
        autoPlay={false}
        loop={true}
        acknowledgeRemotionLicense={true}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card title={assetA?.name || "Asset A"} className="p-0 bg-black aspect-video relative overflow-hidden">
        {renderAsset(assetA)}
      </Card>
      <Card title={assetB?.name || "Asset B"} className="p-0 bg-black aspect-video relative overflow-hidden">
        {renderAsset(assetB)}
      </Card>
    </div>
  );
};


