import {
  createInitializeMetadataPointerInstruction,
  createInitializeMint2Instruction,
  ExtensionType,
  getMintLen,
  LENGTH_SIZE,
  TOKEN_2022_PROGRAM_ID,
  TYPE_SIZE,
} from "@solana/spl-token";
import {
  createInitializeInstruction,
  createUpdateFieldInstruction,
  pack,
} from "@solana/spl-token-metadata";
import {
  SystemProgram,
  Transaction,
  type Connection,
  type PublicKey,
} from "@solana/web3.js";

const DECIMALS = 6;

type MintParams = {
  payer: PublicKey;
  mint: PublicKey;
  name: string;
  symbol: string;
  uri: string;
  image: string;
};

export async function buildMintTransaction(
  connection: Connection,
  { payer, mint, name, symbol, uri, image }: MintParams,
) {
  // Token-2022 mint with the metadata stored on-chain: the metadata
  // pointer makes the mint itself the metadata account.
  const additionalMetadata: [string, string][] = image
    ? [["image", image]]
    : [];
  const metadataSize =
    TYPE_SIZE +
    LENGTH_SIZE +
    pack({
      mint: mint,
      updateAuthority: payer,
      name,
      symbol,
      uri,
      additionalMetadata,
    }).length;
  const mintSize = getMintLen([ExtensionType.MetadataPointer]);
  const lamports = await connection.getMinimumBalanceForRentExemption(
    mintSize + metadataSize,
  );

  const transaction = new Transaction().add(
    SystemProgram.createAccount({
      fromPubkey: payer,
      newAccountPubkey: mint,
      space: mintSize,
      lamports,
      programId: TOKEN_2022_PROGRAM_ID,
    }),
    createInitializeMetadataPointerInstruction(
      mint,
      payer,
      mint,
      TOKEN_2022_PROGRAM_ID,
    ),
    createInitializeMint2Instruction(
      mint,
      DECIMALS,
      payer,
      payer,
      TOKEN_2022_PROGRAM_ID,
    ),
    createInitializeInstruction({
      programId: TOKEN_2022_PROGRAM_ID,
      metadata: mint,
      updateAuthority: payer,
      mint: mint,
      mintAuthority: payer,
      name,
      symbol,
      uri,
    }),
  );

  for (const [field, value] of additionalMetadata) {
    transaction.add(
      createUpdateFieldInstruction({
        programId: TOKEN_2022_PROGRAM_ID,
        metadata: mint,
        updateAuthority: payer,
        field,
        value,
      }),
    );
  }

  return transaction;
}
