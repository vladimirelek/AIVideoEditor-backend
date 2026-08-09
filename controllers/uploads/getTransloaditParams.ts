import crypto from "crypto";

import { Request, Response } from "express";
//Get Transloadit params for the frontend to upload videos to Transloadit

export const getTransloaditParams = async (req: Request, res: Response) => {
  const authKey = process.env.TRANSLOADIT_KEY;
  const authSecret = process.env.TRANSLOADIT_SECRET;
  const notifyUrl =
    process.env.NOTIFY_URL || `${process.env.API_URL}/api/uploads/webhook`;

  if (!authSecret) {
    return res.status(500).json({ error: "TRANSLOADIT_SECRET not configured" });
  }
  const params = {
    auth: {
      key: authKey,
      expires: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
    steps: {
      video: {
        robot: "/video/encode",
        use: ":original",
        preset: "ipad-high",
        result: true,
      },
    },
    notify_url: notifyUrl,
  };

  const paramsJson = JSON.stringify(params);

  const signature = crypto
    .createHmac("sha1", authSecret)
    .update(paramsJson)
    .digest("hex");

  return res.send({
    params,
    signature,
  });
};
