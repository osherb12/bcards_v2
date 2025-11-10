import Card from "../models/Card.ts";
import { type ICardDocument, type ICardCreation } from "../types/types.ts"; 
import { Types } from "mongoose";

/**
 * Finds all business cards in the database.
 */
export const findAllCards = async (): Promise<ICardDocument[]> => {
    return Card.find() as Promise<ICardDocument[]>;
};

/**
 * Finds a single card by its ID.
 */
export const findCardById = async (id: string): Promise<ICardDocument | null> => {
    return Card.findById(id) as Promise<ICardDocument | null>;
};

/**
 * Finds all cards created by a specific user.
 */
export const findCardsByUserId = async (userId: string): Promise<ICardDocument[]> => {
    return Card.find({ userId }) as Promise<ICardDocument[]>;
};

/**
 * Creates a new card, generating a unique business number and linking to the user.
 * @param cardData The card creation DTO from the client.
 * @param userId The ID of the authenticated user creating the card.
 * @returns The newly created card document.
 */
export const createCard = async (cardData: ICardCreation, userId: string): Promise<ICardDocument> => {
    
    let bizNumber: number;
    let isUnique = false;

    // --- FIX: Robust unique bizNumber generation ---
    do {
        // Generate a 7-digit random number
        bizNumber = Math.floor(Math.random() * 9000000) + 1000000;
        const existingCard = await Card.findOne({ bizNumber });
        if (!existingCard) {
            isUnique = true;
        }
    } while (!isUnique);
    // -----------------------------------------------------

    const card = new Card({
        ...cardData,
        userId: new Types.ObjectId(userId), // Link to the user who created it
        bizNumber: bizNumber, // Set the generated unique business number
    });
    await card.save();
    return card as ICardDocument;
};
/**
 * Updates a card using partial data.
 */
export const updateCard = async (id: string, cardData: Partial<ICardCreation>): Promise<ICardDocument | null> => {
    return Card.findByIdAndUpdate(id, cardData, { new: true }) as Promise<ICardDocument | null>;
};

/**
 * Deletes a card by ID.
 */
export const deleteCard = async (id: string): Promise<ICardDocument | null> => {
    return Card.findByIdAndDelete(id) as Promise<ICardDocument | null>;
};

/**
 * Adds a user's ID to a card's `likes` array (ensuring no duplicates).
 */
export const likeCard = async (cardId: string, userId: string): Promise<ICardDocument | null> => {
    // $addToSet adds the userId only if it's not already in the array
    return Card.findByIdAndUpdate(
        cardId,
        { $addToSet: { likes: userId } },
        { new: true }
    ) as Promise<ICardDocument | null>;
};

/**
 * Removes a user's ID from a card's `likes` array.
 */
export const unlikeCard = async (cardId: string, userId: string): Promise<ICardDocument | null> => {
    // $pull removes the userId from the array
    return Card.findByIdAndUpdate(
        cardId,
        { $pull: { likes: userId } },
        { new: true }
    ) as Promise<ICardDocument | null>;
};